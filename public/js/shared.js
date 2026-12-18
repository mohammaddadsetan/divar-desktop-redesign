import {
  logout,
  resendOptCode,
  submitNumber,
  verifyOtp,
} from "../../utils/auth.js";
import {
  getCategory,
  getLocations,
  getMe,
  getSocials,
  getToken,
  isLogin,
} from "../../utils/shared.js";
import { baseURL } from "../../utils/shared.js";
import {
  deleteParamFromUrl,
  getFromLocalStorage,
  getParamFromUrl,
  setParamToUrl,
  setToLocalStorage,
} from "../../utils/utils.js";
const searchInput = document.querySelector("#global_search_input");
const mostSearchedContainer = document.querySelector("#most_searched");
let selectedCitiesArray = [];
const moreSearch = ["ماشین", "ساعت", "کیف", "لباس", "گوشی", "پارس"];

const setCitiesIntoNavbar = () => {
  const headerCityTitle = document.querySelector("#header-city-title");
  if (headerCityTitle) {
    const city = getFromLocalStorage("cities");
    if (!city) {
      setToLocalStorage("cities", [{ city: "تهران", id: "301" }]);
      headerCityTitle.innerHTML = "تهران";
    } else {
      if (city.length === 1) {
        headerCityTitle.innerHTML = city[0].city;
      } else {
        headerCityTitle.innerHTML = city.length + " شهر";
      }
    }
  }
};

window.addEventListener("load", () => {
  setCitiesIntoNavbar();
  const socialContainer = document.querySelector("#footer__social-media");
  getSocials().then((response) => {
    const socials = response.data.socials;

    socials.forEach((social) => {
      socialContainer?.insertAdjacentHTML(
        "beforeend",
        ` <a href="${social.link}" class="sidebar__icon-link">
              <img
                width="18px"
                height="18px"
                src="${baseURL}/${social.icon.path}
                alt="${social.name}"
                class="sidebar__icon bi bi-twitter" />
            </a>`,
      );
    });
  });

  searchInput?.addEventListener("keyup", (e) => {
    e.preventDefault();
    if (e.keyCode == 13) {
      if (e.target.value) {
        setParamToUrl("search", e.target.value);
      } else {
        deleteParamFromUrl("search");
      }
    }
  });

  let inputValue = getParamFromUrl("search");
  searchInput ? (searchInput.value = inputValue) : "";

  let categoryValue = getParamFromUrl("categoryId");

  moreSearch.forEach((search) => {
    let href = `posts.html?search=${search}${categoryValue ? `&categoryId=${categoryValue}` : ""}`;
    mostSearchedContainer?.insertAdjacentHTML(
      "beforeend",
      `<li class="header__searchbar-dropdown-item">
      <a href="${href}" class="header__searchbar-dropdown-link">
      ${search}
      </a></li>`,
    );
  });
});

const searchInputContainer = document.querySelector(
  "#header__searchbar-dropdown",
);
const inputOverlay = document.querySelector(".searchbar__modal-overlay");

searchInput?.addEventListener("click", () => {
  searchInputContainer.classList.add("header__searchbar-dropdown--active");
});

inputOverlay?.addEventListener("click", (e) => {
  e.stopPropagation();
  searchInputContainer.classList.remove("header__searchbar-dropdown--active");
});

// cities modal codes

const showModalBtn = document.querySelector(".header__city");
const cityModal = document.querySelector("#city-modal");
const deleteCitiesButton = document.querySelector("#delete-all-cities");
const citiesModalList = document.querySelector("#city_modal_list");

const selectedCityContainer = document.querySelector("#city-selected");
const acceptBtn = document.querySelector(".city-modal__accept");
const closeBtn = document.querySelector(".city-modal__close");
const cityModalOverlay = document.querySelector(".city-modal__overlay");
const modalSearchInput = document.querySelector("#city-modal-search-input");

window.addEventListener("load", () => {
  const selectedCitites = getFromLocalStorage("cities");
  selectedCitiesArray = [...selectedCitites];
  cityTags(selectedCitiesArray);

  getLocations().then((response) => {
    showProvinces(response.provinces);

    window.showCities = (provinceId, provinceName) => {
      citiesModalList.innerHTML = "";
      citiesModalList.insertAdjacentHTML(
        "beforeend",
        `
            <li id="city_modal_all_province" class="city_modal_all_province" onclick='showProvinces(${JSON.stringify(response.provinces)})'>
            <span>کل استان ها</span>
            <i class=""bi bi-arrow-right-short></i>
            </li>
            <li class="city-modal__cities-item city-item select-all-city">
            <span> انتخاب تمام شهر های ${provinceName}</span>
            <div class=""checkboxshape></div>
            <input id="city-item-checkbox" type="checkbox"/>
            </li>
    `,
      );
      const cities = response.cities.filter(
        (city) => city.province_id == provinceId,
      );
      cities.forEach((city) => {
        const isSelected = selectedCitiesArray.some(
          (selectedcity) => selectedcity.id == city.id,
        );

        citiesModalList.insertAdjacentHTML(
          "beforeend",
          `
         <li class="city-modal__cities-item city-item" id="city-${city.id}" onclick="cityChecked('${city.name}','${city.id}',event)">
          <span>${city.name}</span>
          <div id="checkboxshape" class="${isSelected ? "active" : ""}"></div>
          <input id="city-item-checkbox" type="checkbox" checked=${isSelected} />
          </li>
    `,
        );
      });
    };
    acceptBtn?.addEventListener("click", () => {
      const isActive = acceptBtn.className.includes(
        "city-modal__accept--active",
      );
      if (isActive) {
        setToLocalStorage("cities", selectedCitiesArray);
        setCitiesIntoNavbar();
        hideModal();
        showProvinces(response.provinces);
        cityTags(selectedCitiesArray);
        const citiesIds = selectedCitiesArray.map((city) => city.id).join("|");

        setParamToUrl("city", citiesIds);
      }
    });
    closeBtn?.addEventListener("click", () => {
      hideModal();
      showProvinces(response.provinces);
      selectedCitiesArray = [...selectedCitites];
      cityTags(selectedCitiesArray);
    });
    cityModalOverlay?.addEventListener("click", () => {
      hideModal();
      showProvinces(response.provinces);
      selectedCitiesArray = [...selectedCitites];
      cityTags(selectedCitiesArray);
    });

    modalSearchInput?.addEventListener("keyup", () => {
      const filteredCitites = response.cities.filter((city) =>
        city.name.startsWith(modalSearchInput.value),
      );
      citiesModalList.innerHTML = "";

      if (modalSearchInput.value && filteredCitites.length) {
        filteredCitites.forEach((city) => {
          const isSelected = selectedCitiesArray.some(
            (selectedcity) => selectedcity.id == city.id,
          );

          citiesModalList.insertAdjacentHTML(
            "beforeend",
            `
         <li class="city-modal__cities-item city-item" id="city-${city.id}" onclick="cityChecked('${city.name}','${city.id}',event)">
          <span>${city.name}</span>
          <div id="checkboxshape" class="${isSelected ? "active" : ""}"></div>
          <input id="city-item-checkbox" type="checkbox" checked=${isSelected} />
          </li>
    `,
          );
        });
      } else {
        showProvinces(response.provinces);
      }
    });
  });
  deleteCitiesButton?.addEventListener("click", () => {
    selectedCitiesArray.forEach((city) => cityChecked(city.city, city.id));
  });
});

const cityTags = (selectedCitties) => {
  selectedCityContainer && (selectedCityContainer.innerHTML = "");
  const error = document.querySelector("#city_modal_error");
  const acceptBtn = document.querySelector(".city-modal__accept");

  if (selectedCitties.length) {
    error && (error.style.display = "none");
    deleteCitiesButton && (deleteCitiesButton.style.display = "block");
    acceptBtn && acceptBtn.classList.add("city-modal__accept--active");

    selectedCitties.forEach((city) => {
      selectedCityContainer?.insertAdjacentHTML(
        "beforeend",
        `<div class="city-modal__selected-item" onclick="cityChecked('${city.city}','${city.id}')" >
           <span class="city-modal__selected-text">${city.city}</span>
          <button class="city-modal__selected-btn">
            <i class="city-modal__selected-icon bi bi-x"> </i>
         </button>
       </div>`,
      );
    });
  } else {
    error.style.display = "block";
    deleteCitiesButton.style.display = "none";
    acceptBtn.classList.remove("city-modal__accept--active");
  }
};

showModalBtn?.addEventListener("click", () => {
  cityModal.classList.add("city-modal--active");
  deleteCitiesButton.style.display = "block";
});

window.showProvinces = (provinces) => {
  citiesModalList && (citiesModalList.innerHTML = "");
  citiesModalList?.scrollTo(0, 0);
  const provincesItems = provinces
    .map((province) => {
      return `
          <li class="city-modal__cities-item province-item" data-province-id="${province.id}" onclick="showCities('${province.id}','${province.name}')">
          <span>${province.name}</span>
          <i class="city-modal__cities-icon bi bi-chevron-left"></i>
          </li>`;
    })
    .join("");

  citiesModalList && (citiesModalList.innerHTML = provincesItems);
};

window.cityChecked = (cityName, cityId) => {
  const li = document.querySelector(`#city-${cityId}`);

  if (li) {
    const input = li.querySelector("input");
    const div = li.querySelector("div");
    const isSelected = selectedCitiesArray.some(
      (selectedCity) => selectedCity.id === cityId,
    );

    if (isSelected) {
      input.checked = false;
      div.classList.remove("active");
    } else {
      input.checked = true;
      div.classList.add("active");
    }
  }

  updateSelctedCityArray(cityId, cityName);
};

const updateSelctedCityArray = (cityId, cityName) => {
  const selectedCityIndex = selectedCitiesArray.findIndex(
    (city) => city.id == cityId,
  );

  if (selectedCityIndex !== -1) {
    // selectedCitiesArray.splice(selectedCityIndex, 1);
    selectedCitiesArray = selectedCitiesArray.filter(
      (city) => city.id !== cityId,
    );

    cityTags(selectedCitiesArray);
  } else {
    let newCity = { city: cityName, id: cityId };
    selectedCitiesArray.push(newCity);
    cityTags(selectedCitiesArray);
  }
};

const hideModal = () => {
  cityModal.classList.remove("city-modal--active");
};

// categories modal codes

const categoryButton = document.querySelector(".header__category-btn");
const categoryModalConatiner = document.querySelector("#header__category-menu");
const categoryModalOverlay = document.querySelector(".category_modal_overlay");
const allCtagoryBtn = document.querySelector("#all-categories-posts");
const mainCategoryListContainer = document.querySelector("#categories-list");
const subCategorylistContainer = document.querySelector("#category-results");

categoryButton?.addEventListener("click", () => {
  categoryModalConatiner.classList.add("header__category-menu--active");
});
categoryModalOverlay?.addEventListener("click", () => {
  categoryModalConatiner.classList.remove("header__category-menu--active");
});

allCtagoryBtn?.addEventListener("click", () => {
  deleteParamFromUrl("categoryId");
});

window.addEventListener("load", () => {
  getCategory().then((mainCategory) => {
    showSubCategories(mainCategory[0].subCategories);
    mainCategory.forEach((category) => {
      mainCategoryListContainer?.insertAdjacentHTML(
        "beforeend",
        `
        
        <li class="header__category-menu-item" onclick="categoryClickHandler('${category._id}')" onmouseenter='showSubCategories(${JSON.stringify(category.subCategories)})'>
      <div class="header__category-menu-link">
       <div class="header__category-menu-link-right">
      <i class="header__category-menu-icon bi bi-house"></i>
${category.title}
     </div>
      <div class="header__category-menu-link left">
       <i class="header__category-menu-arrow-icon bi bi-chevron-left"></i>
     </div>
       </div>
     </li>
        `,
      );
    });
  });

  window.showSubCategories = (subCategories) => {
    subCategorylistContainer ? (subCategorylistContainer.innerHTML = "") : "";
    subCategories.forEach((category) => {
      subCategorylistContainer?.insertAdjacentHTML(
        "beforeend",
        `
    <div>
  <ul class="header__category-dropdown-list" >
    <div class="header__category-dropdown-title" onclick="categoryClickHandler('${category._id}')">${category.title}</div>

    ${category.subCategories
      .map(
        (subCategory) => `  
      <li class="header__category-dropdown-item" onclick="categoryClickHandler('${subCategory._id}')">
      <div class="header__category-dropdown-link">${subCategory.title}</div>
    </li>`,
      )
      .join("")}
  
  </ul>
</div>
    `,
      );
    });
  };

  window.categoryClickHandler = (categoryId) => {
    setParamToUrl("categoryId", categoryId);
  };
});

const login_modal_overlay = document.querySelector(".login_modal_overlay");
const loginModalCloseButton = document.querySelector(
  ".login-modal__header-btn",
);
const noteTrashIcon = document.querySelector("#note-trash-icon");
const loginModal = document.querySelector("#login-modal");
const modalSubmitBtn = document.querySelector(".submit_phone_number_btn");
const loginBtn = document.querySelector(".login_btn");
const textarea = document.querySelector("#note-textarea");

const showLoginModal = async () => {
  let isUserLogin = await isLogin();

  if (isUserLogin) {
    textarea.addEventListener("keyup", () => {
      if (textarea.value.trim()) {
        noteTrashIcon.style.display = "block";

        noteTrashIcon.addEventListener("click", () => {
          textarea.value = "";
          noteTrashIcon.style.display = "none";
        });
      } else {
        noteTrashIcon.style.display = "none";
      }
    });
  } else {
    loginModal.classList.add("login-modal--active");

    login_modal_overlay.addEventListener("click", () =>
      loginModal.classList.remove("login-modal--active"),
    );
    loginModalCloseButton.addEventListener("click", () =>
      loginModal.classList.remove("login-modal--active"),
    );
  }
};
const resendCodeBtn = document.querySelector(".req_new_code_btn");

resendCodeBtn?.addEventListener("click", () => {
  resendOptCode();
});
modalSubmitBtn?.addEventListener("click", () => {
  submitNumber();
});

loginBtn?.addEventListener("click", () => {
  verifyOtp();
});

const myDivarBtn = document.querySelector(".header_dropdown");
const header_dropdown_menu = document.querySelector(".header_dropdown_menu");
myDivarBtn?.addEventListener("click", async () => {
  if (header_dropdown_menu) {
    header_dropdown_menu.innerHTML = "";
  }

  let isUserLogin = await isLogin();
  if (isUserLogin) {
    getMe().then((user) => {
      header_dropdown_menu?.insertAdjacentHTML(
        "beforeend",
        `
  <li class="header__left-dropdown-item header_dropdown-item_account">
      <a href="/pages/userPanel/posts.html" class="header__left-dropdown-link login_dropdown_link">
         <i class="header__left-dropdown-icon bi bi-box-arrow-in-left"></i>
          <div>
            <span>کاربر دیوار</span>
             <p>تلفن ${user.phone}</p>
          </div>
      </a>
  </li>
   <li class="header__left-dropdown-item">
      <a href="/pages/userPanel/verify.html" class="header__left-dropdown-link ">
         <i class="header__left-dropdown-icon bi bi-bookmark"></i>
          تاببد هویت
      </a>
  </li>
 <li class="header__left-dropdown-item">
      <a href="/pages/userPanel/bookmarks.html" class="header__left-dropdown-link ">
         <i class="header__left-dropdown-icon bi bi-bookmark"></i>
         نشان ها
      </a>
  </li> <li class="header__left-dropdown-item">
      <a href="/pages/userPanel/notes.html" class="header__left-dropdown-link ">
         <i class="header__left-dropdown-icon bi bi-journal"></i>
     یادداشت ها
      </a>
  </li> <li class="header__left-dropdown-item logout-link" id="login_btn">
      <p href="#" class="header__left-dropdown-link ">
         <i class="header__left-dropdown-icon bi bi-shop"></i>
         خروج
      </p>
  </li>

  `,
      );
      if (user) {
        const logoutBtn = document.querySelector(".logout-link");

        logoutBtn?.addEventListener("click", logout);
      }
    });
  } else {
    header_dropdown_menu?.insertAdjacentHTML(
      "beforeend",
      `
                <li class="header__left-dropdown-item ">
                     <span href="/pages/userPanel/posts" class="header__left-dropdown-link login_dropdown_link" id="login-btn">
                        <i class="header__left-dropdown-icon bi bi-box-arrow-in-left"></i>
                      ورود
                     </span>
                </li>
                <li class="header__left-dropdown-item ">
                     <div href="/pages/userPanel/bookmarks.html" class="header__left-dropdown-link">
                        <i class="header__left-dropdown-icon bi bi-bookmark"></i>
                      نشان ها
                     </div>
                </li>
                <li class="header__left-dropdown-item ">
                     <div href="/pages/userPanel/bookmarks.html" class="header__left-dropdown-link">
                        <i class="header__left-dropdown-icon bi bi-journal"></i>
                      یادداشت ها
                     </div>
                </li>
                <li class="header__left-dropdown-item ">
                     <div href="/pages/userPanel/bookmarks.html" class="header__left-dropdown-link">
                        <i class="header__left-dropdown-icon bi bi-clock-history"></i>
                     بازدید های اخیر
                     </div>
                </li>

              `,
    );

    header_dropdown_menu.addEventListener("click", () => {
      showLoginModal();
    });
  }
});

const createPost = document.querySelector(".create_post_btn");

createPost?.addEventListener("click", async () => {
  const isUserLogin = await isLogin();
  if (isUserLogin) {
    location.href = "/pages/new.html";
  } else {
    showLoginModal();
  }
});

const removeFromBookmark = async (postId) => {
  const res = await fetch(`${baseURL}/v1/bookmark/${postId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${getToken()}` },
  });

  return res;
};

export { showLoginModal, removeFromBookmark };
