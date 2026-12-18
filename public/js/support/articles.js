import { baseURL, getAllCategories } from "../../../utils/shared.js";
import { getParamFromUrl } from "../../../utils/utils.js";

const loader = document.querySelector("#loading-container");
const breadcrumb = document.querySelector("#breadcrumb span");
const categoryInfo = document.querySelector("#category-info");
const articlesConnatiner = document.querySelector("#articles");
window.addEventListener("load", () => {
  getAllCategories().then((categories) => {
    const categoryId = getParamFromUrl("id");
    loader.style.display = "none";

    const category = categories.find((category) => category._id === categoryId);
    console.log(category);

    breadcrumb.innerHTML = category.name;
    document.title = category.name;
    categoryInfo.insertAdjacentHTML(
      "beforeend",
      `
        <img class="category-info-icon" src='${baseURL}/${category.pic.path}'/>
        <p class="category-info-title">${category.name}</p>
        `,
    );

    category.articles.forEach((article) => {
      articlesConnatiner.insertAdjacentHTML(
        "beforeend",
        `
         <a href="/pages/support/article.html?id=${article._id}" class="article">
        
           <div>
              <p>${article.title}</p>
           <span>${article.body.slice(0, 220)}...</span>
           </div>
           
           <i class="bi bi-arrow-left"></i>
         </a>
        `,
      );
    });
  });
});
