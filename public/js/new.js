import { getCategories, isLogin } from "../../utils/shared.js";
const loader = document.querySelector("#loading-container");
const showDescription = document.querySelector("#description-checkbox");
const categoriesContainer = document.querySelector("#categories");
let allSubCategories = [];

window.addEventListener("load", async () => {
  const isUserLogin = await isLogin();
  if (!isUserLogin) {
    return (location.href = "/pages/posts.html");
  }

  getCategories().then((categories) => {
    allSubCategories = categories.flatMap((category) =>
      category.subCategories.flatMap(
        (subcategory) => subcategory.subCategories,
      ),
    );
    console.log(allSubCategories);

    loader.style.display = "none";

    const showCategories = document.querySelector(".show-categoies");
    const allCategories = document.querySelector("#categories-container");
    showCategories.addEventListener("click", () => {
      showCategories.classList.remove("active");
      allCategories.classList.add("active");
    });

    showDescription.addEventListener("change", () => {
      createMainCategory(categories);
    });

    createMainCategory(categories);

    window.createSubCategory = (subCategories, categoryId, title) => {
      if (subCategories) {
        categoriesContainer.innerHTML = "";
        createMainCategory(subCategories);

        const mainCategory = categories.find(
          (category) => category._id === categoryId,
        );

        if (mainCategory) {
          categoriesContainer.insertAdjacentHTML(
            "afterbegin",
            `  <div class="back" onclick='createMainCategory(${JSON.stringify(categories)})'>
       
          <i class="bi bi-chevron-left"></i>
          <p>  بازگشت به همه دسته بندی ها </p>
        </div>`,
          );
        } else {
          const subCategory = categories.find((category) =>
            category.subCategories.find(
              (subCategory) => subCategory._id === categoryId,
            ),
          );

          if (subCategory) {
            categoriesContainer.insertAdjacentHTML(
              "afterbegin",
              `  <div class="back" onclick='createSubCategory(${JSON.stringify(subCategory.subCategories)},${JSON.stringify(subCategory._id)},${JSON.stringify(subCategory.title)})'>
       
          <i class="bi bi-chevron-left"></i>
          <p>  بازگشت به ${title} </p>
        </div>`,
            );
          }
        }
      } else {
        location.href = `/pages/new/registerPost.html?id=${categoryId}`;
      }
    };
  });
});

window.createMainCategory = (categories) => {
  categoriesContainer.innerHTML = "";

  categories.forEach((category) => {
    categoriesContainer.insertAdjacentHTML(
      "beforeend",
      `
          <div class="box" onclick='createSubCategory(${JSON.stringify(category.subCategories)},${JSON.stringify(category._id)},${JSON.stringify(category.title)})'>
            <div class="details">
              <div>
                <i class="bi bi-house-door"></i>
                <p>${category.title}</p>
              </div>
              ${showDescription.checked ? `<span>${category.description}</span>` : ""}
            </div>
            <i class="bi bi-chevron-left"></i>

          </div>

  `,
    );
  });
};

const searchInput = document.querySelector("#search-input");
const searchResult = document.querySelector("#result-container");
const removeIcon = document.querySelector("#remove-icon");
searchInput.addEventListener("keyup", (e) => {
  searchResult.innerHTML = "";

  if (searchInput.value) {
    const filteredCategories = allSubCategories.filter((category) =>
      category.title.includes(searchInput.value),
    );

    if (filteredCategories.length) {
      filteredCategories.forEach((category) => {
        searchResult.insertAdjacentHTML(
          "beforeend",
          `
                <a href='/pages/new/registerPost.html?id=${category._id}' class="search-result">
                <p>${category.title}</p>
                <i class="bi bi-chevron-left"></i>
                
                </a>
    `,
        );
      });
    } else {
      searchResult.insertAdjacentHTML(
        "beforeend",
        `
        <div class="empty">
        <img src="/public/images/main/articles.png"/>
        <p>نتیحه ای برای جست و جو یافت نشد</p>
        </div>
        `,
      );
    }
    removeIcon.classList.add("active");

    searchResult.classList.add("active");
  } else {
  }
});

removeIcon.addEventListener("click", () => {
  searchInput.value = "";
  searchResult.innerHTML = "";
  searchResult.classList.remove("active");
  removeIcon.classList.remove("active");
});
