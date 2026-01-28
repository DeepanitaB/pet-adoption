// ================= Helper =================
const $ = (id) => document.getElementById(id);

// --------------------- DOM References ---------------------

const categoriesContainer = $("categories");
const cardsContainer = document.querySelector(".cards");
const likedWrapper = $("likedWrapper");
const likedContainer = $("likedPets");
const modal = $("my_modal_1");
const sortBtn = $("sortBtn");

// ================= State =================

let allPets = [];
let currentPets = [];
let activeCategory = "all";

// ================= Loader =================
const showLoader = () => {
  cardsContainer.innerHTML = `
    <div class="flex justify-center py-20">
      <span class="loading loading-spinner loading-lg text-teal-600"></span>
    </div>
  `;
};

// ================= Error message functions =================
const showError = (message = "Something went wrong 😢") => {
  cardsContainer.innerHTML = `
    <div class="flex flex-col justify-center items-center py-20 text-center">
      <img src="images/error.webp" class="h-32 w-32 mb-4" />
      <p class="text-lg font-semibold text-gray-700">${message}</p>
      <p class="text-sm text-gray-500 mt-2">
        Please try again later.
      </p>
    </div>
  `;
};

const showCategoryError = (message) => {
  categoriesContainer.innerHTML = `
    <div class="text-center text-red-500 font-medium py-4">
      ${message}
    </div>
  `;
};

// ================= Fetch Categories =================
const loadCategories = async () => {
  try {
    const res = await fetch(
      "https://openapi.programming-hero.com/api/peddy/categories",
    );

    if (!res.ok) throw new Error("Failed to load categories");

    const data = await res.json();
    displayCategories(data.categories);
  } catch (error) {
    console.error(error.message);
    showCategoryError("Failed to load pet categories 🐾");
  }
};

// ================= Display Categories =================
const displayCategories = (categories) => {
  categoriesContainer.innerHTML = "";

  categories.forEach((item) => {
    const btn = document.createElement("button");
    btn.id = `btn-${item.id}`;
    btn.className =
      "category-btn flex items-center gap-2 px-10 py-4 rounded-xl border border-gray-200 bg-white hover:border-teal-400 hover:bg-teal-50 transition";

    // icon
    const img = document.createElement("img");
    img.src = item.category_icon;
    img.alt = item.category;
    img.className = "w-5 h-5";

    // text
    const span = document.createElement("span");
    span.innerText = item.category;

    // append icon + text
    btn.appendChild(img);
    btn.appendChild(span);

    btn.onclick = () => loadPetsByCategory(item.category);

    categoriesContainer.appendChild(btn);
  });
};

// ================= Active Category =================
const setActiveCategory = (category) => {
  const buttons = document.querySelectorAll(".category-btn");

  buttons.forEach((btn) => {
    btn.classList.remove("border-teal-600", "bg-teal-50", "text-teal-600");

    if (btn.innerText.trim() === category) {
      btn.classList.add("border-teal-600", "bg-teal-50", "text-teal-600");
    }
  });

  activeCategory = category;
};

// ================= Fetch All Pets =================
const loadAllPets = async () => {
  try {
    showLoader();

    const res = await fetch(
      "https://openapi.programming-hero.com/api/peddy/pets",
    );

    if (!res.ok) throw new Error("Failed to load pets");

    const data = await res.json();
    allPets = data.pets || data.data || [];

    setTimeout(() => {
      displayPets(allPets);
      setActiveCategory("All");
    }, 2000);
  } catch (error) {
    console.error(error.message);
    showError("Failed to load pets 🐶");
  }
};

// ================= Fetch Pets By Category =================
const loadPetsByCategory = async (category) => {
  try {
    showLoader();
    activeCategory = category;

    const res = await fetch(
      `https://openapi.programming-hero.com/api/peddy/category/${category}`,
    );

    if (!res.ok) throw new Error("Category pets not found");

    const data = await res.json();

    setTimeout(() => {
      displayPets(data.data || []);
      setActiveCategory(category);
    }, 2000);
  } catch (error) {
    console.error(error.message);
    showError(`No pets found for "${category}" 🐕`);
  }
};

// ================= Display Pets =================
const displayPets = (pets) => {
  currentPets = pets;
  cardsContainer.innerHTML = "";

  if (!pets || pets.length === 0) {
    cardsContainer.innerHTML = `
    <div class="col-span-3 bg-gray-50 rounded-2xl flex flex-col items-center justify-center text-center py-20 mb-10">
      <img src="images/error.webp" class="h-28 w-28 sm:h-32 sm:w-32 md:h-40 md:w-40 object-cover mb-6"/> 
      <p class="text-gray-900 font-semibold">
        No pets available in this category 🐾
      </p>
    </div>  
    `;
    return;
  }

  pets.forEach((pet) => {
    const div = document.createElement("div");
    div.className = "card bg-base-100 shadow p-4 mb-6";

    div.innerHTML = `
      <figure class="w-full overflow-hidden rounded-lg">
        <img src="${pet.image}" alt="Pet image"
         class="w-full h-full object-cover transition-transform duration-300 hover:scale-105
           aspect-[4/3]
           sm:aspect-[4/3]
           md:aspect-[3/2]
           lg:aspect-[16/10]"/>
      </figure>

      <div class="card-body p-2">
        <h2 class="font-semibold">${pet.pet_name || "Unknown"}</h2>
        <p>Breed: ${pet.breed || "Not Available"}</p>
        <p>Birth: ${pet.date_of_birth || "N/A"}</p>
        <p>Gender: ${pet.gender || "N/A"}</p>
        <p class="font-medium">
          Price: ${pet.price ? "$" + pet.price : "Not Available"}
        </p>

        <div class="flex gap-2 mt-2">
          <button class="btn btn-sm btn-outline text-teal-600 hover:bg-teal-600" onclick="likePet('${
            pet.image
          }', this)">
            <i class="fa-regular fa-thumbs-up text-lg"></i>
          </button>
          <button class="btn btn-sm btn-outline text-teal-600 hover:bg-teal-600" onclick="adoptPet(this)">
            Adopt
          </button>
          <button class="btn btn-sm btn-outline text-teal-600 hover:bg-teal-600" onclick="loadPetDetails(${
            pet.petId
          })">
            Details
          </button>
        </div>
      </div>
    `;

    cardsContainer.appendChild(div);
  });
};

// ================= toggleLikedWrapper  =================
const toggleLikedWrapper = () => {
  if (likedContainer.children.length > 0) {
    likedWrapper.classList.remove("hidden");
  } else {
    likedWrapper.classList.add("hidden");
  }
};

// ================= Like Pet =================
const likePet = (img, btn) => {
  // icon change
  const icon = btn.querySelector("i");
  icon.classList.remove("fa-regular");
  icon.classList.add("fa-solid", "text-teal-600");

  btn.disabled = true;

  // wrapper show
  likedWrapper.classList.remove("hidden");

  // image create
  const image = document.createElement("img");
  image.src = img;
  image.className =
    "w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 object-cover rounded-lg";

  likedContainer.appendChild(image);

  toggleLikedWrapper();
};

// ================= Adopt Button =================
const adoptPet = (btn) => {
  let count = 3;
  btn.innerText = count;

  const timer = setInterval(() => {
    count--;
    btn.innerText = count;

    if (count === 0) {
      clearInterval(timer);
      btn.innerText = "Adopted";
      btn.disabled = true;
      btn.classList.add("btn-disabled");
    }
  }, 1000);
};

// ================= Fetch Pet Details Modal =================
const loadPetDetails = async (id) => {
  try {
    const res = await fetch(
      `https://openapi.programming-hero.com/api/peddy/pet/${id}`,
    );

    if (!res.ok) throw new Error("Pet details not found");

    const data = await res.json();
    const pet = data.petData;

    modal.querySelector(".modal-box").innerHTML = `
      <img src="${pet.image}" class="rounded w-full h-full object-cover mb-4"/>
      <h3 class="text-xl font-bold mb-3">${pet.pet_name}</h3>
      <p><b>Breed:</b> ${pet.breed || "N/A"}</p>
      <p><b>Gender:</b> ${pet.gender || "N/A"}</p>
      <p><b>vaccinated status:</b> ${pet.vaccinated_status || "N/A"}</p>
      <p><b>Birth:</b> ${pet.date_of_birth || "N/A"}</p>
      <p><b>Price:</b> ${pet.price ? "$" + pet.price : "N/A"}</p>
      <p class="mt-3">${pet.pet_details || "No description available"}</p>

      <div class="modal-action">
        <form method="dialog" class="w-full">
          <button class="btn w-full bg-teal-600 text-white hover:bg-teal-300 border-none">Cancel</button>
        </form>
      </div>
    `;

    modal.showModal();
  } catch (error) {
    console.error(error.message);
    alert("Failed to load pet details 😢");
  }
};

// ================= Sort By Price =================
sortBtn.onclick = () => {
  const sorted = [...currentPets].sort(
    (a, b) => (b.price || 0) - (a.price || 0),
  );
  displayPets(sorted);
};

// ================= Init =================
loadCategories();
loadAllPets();
