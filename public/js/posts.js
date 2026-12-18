import { baseURL, getCategory, getPosts } from "../../utils/shared.js";
import {
  differenceBetweenNowAndCreatedAt,
  getFromLocalStorage,
  setParamToUrl,
  getParamFromUrl,
  deleteParamFromUrl,
} from "../../utils/utils.js";
let backupPosts = null;

window.deleteParamFromUrl = deleteParamFromUrl;
window.addEventListener("load", () => {
  const loader = document.querySelector("#loading-container");

  const cities = getFromLocalStorage("cities");
  if (cities.length === 1) {
    document.title = `دیوار ${cities[0].city} - آگهی های رایگان خرید، فروش و استخدام | دیوار`;
  } else {
    document.title = `دیوار ${cities.length} شهر - آگهی های رایگان خرید، فروش و استخدام | دیوار`;
  }
  const citiesIds = cities.map((city) => city.id).join("|");

  getPosts(citiesIds).then((response) => {
    loader.style.display = "none";
    const posts = response.data.posts;
    backupPosts = response.data.posts;
    postGenerator(posts);

    getCategory().then((data) => {
      showCategories(data);
    });
  });
});

const postGenerator = (posts) => {
  const postContainer = document.querySelector("#posts-container");
  if (posts) {
    const allPost = posts
      .map((post) => {
        const date = differenceBetweenNowAndCreatedAt(post.createdAt);
        return ` <div class="col-4">
              <a href="post.html?id=${post._id}" class="product-card">
                <div class="product-card__right">
                  <div class="product-card__right-top">
                    <p class="product-card__link">${post.title}</p>
                  </div>
                  <div class="product-card__right-bottom">
                    <span class="product-card__condition">${
                      post.dynamicFields[0]?.data
                    }</span>
                    <span class="product-card__price">
                      ${
                        post.price === 0
                          ? "توافقی"
                          : post.price.toLocaleString() + " تومان"
                      }
                    </span>
                    <span class="product-card__time">${date}</span>
                  </div>
                </div>
                <div class="product-card__left">
                ${
                  post.pics.length
                    ? `
                      <img
                        class="product-card__img img-fluid"
                        src="${baseURL}/${post.pics[0].path}"
                      />`
                    : `
                      <img
                        class="product-card__img img-fluid"
                        src="/public/images/main/noPicture.PNG"
                      />`
                }
                  
                </div>
              </a>
            </div>`;
      })
      .join("");

    postContainer.innerHTML = allPost;
  } else {
    postContainer.insertAdjacentHTML(
      "beforeend",
      `<p class="empty">آگهی برای این شهر وجود ندارد</p>`,
    );
  }
};

const showCategories = (categories) => {
  const categoriesContainer = document.querySelector("#categories-container");
  const categoryId = getParamFromUrl("categoryId");

  if (!categoryId) {
    categories.forEach((category) => {
      categoriesContainer.insertAdjacentHTML(
        "beforeend",
        `
  
   <div class="sidebar__category-link" id="category-${category._id}" onclick="categoryClickHandler('${category._id}')" >
      <div class="sidebar__category-link_details">
        <i class="sidebar__category-icon bi bi-hause"></i>
        <p>${category.title}</p>
      </div>
    </div>
  `,
      );
    });
  } else {
    const mainCategory = categories.find(
      (category) => category._id === categoryId,
    );

    if (mainCategory) {
      showCategoryAndSubCategory(categoriesContainer, categoryId, mainCategory);
    } else {
      const subCategories = categories.flatMap((category) => {
        return category.subCategories;
      });

      const subCategory = subCategories.find(
        (subcategory) => subcategory._id === categoryId,
      );

      if (subCategory) {
        showCategoryAndSubCategory(
          categoriesContainer,
          categoryId,
          subCategory,
        );

        filterGenerator(subCategory.filters);
      } else {
        const subSubCategories = subCategories.flatMap(
          (subCategory) => subCategory.subCategories,
        );

        const subSubCategory = subSubCategories.find(
          (subSubCategory) => subSubCategory._id === categoryId,
        );

        if (subSubCategory) {
          filterGenerator(subSubCategory.filters);

          const subSubCatgoryParent = subCategories.find(
            (subcategory) => subcategory._id === subSubCategory.parent,
          );

          showCategoryAndSubCategory(
            categoriesContainer,
            categoryId,
            subSubCatgoryParent,
          );
        } else {
          categoriesContainer.insertAdjacentHTML(
            "beforeend",
            `<div>دسته بندی مورد نظر یافت نشد</div>`,
          );
        }
      }
    }
  }
};

window.categoryClickHandler = (categoryId) => {
  setParamToUrl("categoryId", categoryId);
};

const showCategoryAndSubCategory = (parentElem, categoryId, category) => {
  const subCategories = category.subCategories
    .map(
      (category) =>
        `<li onclick="categoryClickHandler('${category._id}')" class='${category._id === categoryId ? "active-subCategory" : ""}'>${category.title}</li>`,
    )
    .join("");

  parentElem.insertAdjacentHTML(
    "beforeend",
    ` <div class="all-categories" onclick="deleteParamFromUrl('categoryId')">
           <p>همه آگهی ها</p>
           <i class="bi bi-arrow-right"></i>
        </div>
        <div class="sidebar__category-link active-category" >
         <div class="sidebar__category-link_details" onclick="categoryClickHandler('${category._id}')">
           <i class="sidebar__category-icon bi bi-hause"></i>
           <p>${category.title}</p>
         </div>
         <ul class="subCategory-list">
         ${subCategories}
         </ul>
        </div>`,
  );
};

const filterGenerator = (filters) => {
  if (filters.length) {
    const filtersContainer = document.querySelector("#sidebar-filters");

    filtersContainer.insertAdjacentHTML(
      "afterbegin",
      `
  ${filters.map((filter) =>
    filter.type === "selectbox"
      ? ` <div
                  class="accordion accordion-flush"
                  id="accordionFlushExample">
                  <div class="accordion-item">
                    <h2 class="accordion-header">
                      <button
                        class="accordion-button collapsed"
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target="#accordion-${filter.slug}"
                        aria-expanded="false"
                        aria-controls="accordion-${filter.slug}">
                        <span class="sidebar__filter-title ">${filter.name}</span>
                      </button>
                    </h2>
                    <div
                      id="accordion-${filter.slug}"
                      class="accordion-collapse collapse"
                      aria-labelledby="flush-headingOne"
                      data-bs-parent="#accordionFlushExample">
                      <div class="accordion-body">
                       <select class='selectbox' onchange="dynamicfilter(this.value,'${filter.slug}')">
<option value='-1'>مقدار پیش فرض</option>
                       ${filter.options.map((option) => `<option value='${option}'>${option}</option>`)}
                       </select>
                    </div>
                  </div>
                </div>`
      : filter.type === "checkbox"
        ? ` <div class="sidebar__filter">
                  <label class="switch">
                    <input
                      id="exchange_controll"
                      class="icon-controll"
                      type="checkbox" />
                    <span class="slider round"></span>
                  </label>
                  <p>${filter.name}</p>
          </div>`
        : "",
  )}
  `,
    );
  }
};

const checkbox_controll = document.querySelectorAll(".checkbox_controll");
const exchangeInput = document.querySelector("#exchange_controll");
const justPhotoInput = document.querySelector("#just_photo_controll");

checkbox_controll.forEach((checkbox) => {
  checkbox.addEventListener("change", () => {
    postFiltering();
  });
});

const priceSelectboxes = document.querySelectorAll(".price_selectbox");
const min_price_selectbox = document.querySelector("#min-price-selectbox");
const max_price_selectbox = document.querySelector("#max-price-selectbox");

priceSelectboxes.forEach((selectbox) => {
  selectbox.addEventListener("change", () => {
    postFiltering();
  });
});

let dynamicFilters = {};

const postFiltering = () => {
  let filteredPosts = backupPosts;

  for (const slug in dynamicFilters) {
    filteredPosts = filteredPosts.filter((post) =>
      post.dynamicFields.some((field) => {
        if (dynamicFilters[slug] == -1) {
          return true;
        } else {
          return field.slug === slug && dynamicFilters[slug] === field.data;
        }
      }),
    );
  }

  if (exchangeInput.checked) {
    filteredPosts = filteredPosts.filter((post) => post.exchange);
  }

  if (justPhotoInput.checked) {
    filteredPosts = filteredPosts.filter((post) => post.pics.length);
  }

  if (min_price_selectbox.value !== "default") {
    filteredPosts = filteredPosts.filter(
      (post) => post.price >= min_price_selectbox.value,
    );
  }

  if (max_price_selectbox.value !== "default") {
    filteredPosts = filteredPosts.filter(
      (post) => post.price <= max_price_selectbox.value,
    );
  }

  postGenerator(filteredPosts);
};

window.dynamicfilter = (value, slug) => {
  dynamicFilters[slug] = value;

  postFiltering();
};
