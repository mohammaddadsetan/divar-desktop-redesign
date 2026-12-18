import { baseURL, getArticlesByCategory } from "../../utils/shared.js";

const loader = document.querySelector("#loading-container");
window.addEventListener("load", () => {
  getArticlesByCategory().then((articlesByCategory) => {
    loader.style.display = "none";

    const popularArticlesContainer =
      document.querySelector("#popular-articles");
    const popularAticles = articlesByCategory.find(
      (article) => article.shortName === "popular_articles",
    );

    const popularArticlesArray = popularAticles.articles
      .map(
        (article) =>
          `
    <a href="/pages/support/article.html?id=${article._id}" class="article">
      <p>${article.title}</p>
      <span>${article.body.slice(0, 220)}...</span>
      <div>
        <i class="bi bi-arrow-left"></i>
        <p>ادامه مقاله</p>
      </div>
    </a>
    
    `,
      )
      .join("");

    popularArticlesContainer.innerHTML = popularArticlesArray;

    const categoriesArticlesContainer = document.querySelector(
      "#categories-container",
    );

    const categoriesArray = articlesByCategory
      .map((category) => {
        return `
     <a href="/pages/support/articles.html?id=${category._id}">
     <img src='${baseURL}/${category.pic.path}' width="64" height="64" alt=""/>
     <div>
     <p>${category.name}</p>

      <span>لورم ایپسوم متن ساختگی با تولید سادگی نامفهوم از صنعت چات. </span>
      </div>
      <i class="bi bi-chevron-left"></i>

    </a>
    `;
      })
      .join("");

    categoriesArticlesContainer.innerHTML = categoriesArray;

    const searchInput = document.querySelector("#search-input");
    const removeIcon = document.querySelector("#remove-icon");
    const searchResult = document.querySelector("#search-result");

    searchInput.addEventListener("keyup", (e) => {
      const allArticles = articlesByCategory.flatMap(
        (category) => category.articles,
      );

      const filteredArticles = allArticles.filter((article) =>
        article.title.includes(searchInput.value),
      );
      if (searchInput.value.trim()) {
        removeIcon.classList.add("active");
        searchResult.classList.add("active");

        searchResult.innerHTML = `
             <a href="/pages/support/search.html?key=${searchInput.value}">
             <i class="bi bi-search"></i>
             ${searchInput.value}
             </a>`;

        if (filteredArticles.length) {
          filteredArticles.forEach((article) => {
            searchResult.insertAdjacentHTML(
              "beforeend",
              `
             <a href="/pages/support/article.html?id=${article._id}">
              <i class="bi bi-search"></i>
              ${article.title}
             </a>
      
      `,
            );
          });
        }

        if (e.keyCode === 13) {
          location.href = `/pages/support/search.html?key=${searchInput.value}`;
        }
      } else {
        searchInput.value = "";
        removeIcon.classList.remove("active");
        searchResult.classList.remove("active");
      }
    });

    removeIcon.addEventListener("click", () => {
      searchInput.value = "";
      removeIcon.classList.remove("active");
      searchResult.classList.remove("active");
    });
  });
});
