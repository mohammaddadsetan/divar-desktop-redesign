import { getArticleById, getRelativeArticles } from "../../../utils/shared.js";
import { getParamFromUrl } from "../../../utils/utils.js";

const loader = document.querySelector("#loading-container");
window.addEventListener("load", () => {
  const articleId = getParamFromUrl("id");
  getArticleById(articleId).then((article) => {
    loader.style.display = "none";

    const breadcumb = document.querySelector("#breadcumb span");
    const title = document.querySelector("#article-title");
    const body = document.querySelector("#article-body");
    breadcumb.innerHTML = article.title;
    title.innerHTML = article.title;
    body.innerHTML = article.body;
    const categoryId = article.categories[0];
    getRelativeArticles(categoryId).then((categories) => {
      const relativeArticlesContainer =
        document.querySelector("#same-articles");
      const relaticeArticles = categories.articles.filter(
        (article) => article._id !== articleId,
      );
      relaticeArticles.forEach((article) => {
        relativeArticlesContainer.insertAdjacentHTML(
          "beforeend",
          `
        <a href="/pages/support/article.html?id=${article._id}">${article.title}</a>
        `,
        );
      });
    });
  });
});
