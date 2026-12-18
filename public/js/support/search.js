import { baseURL } from "../../../utils/shared.js";
import { getParamFromUrl } from "../../../utils/utils.js";

const loader = document.querySelector("#loading-container");
const searchTitle = document.querySelector(".search-title span");
const breadcrumb = document.querySelector("#breadcrumb span");
const searchResult = document.querySelector("#search-results");
window.addEventListener("load", async () => {
  const searchKey = getParamFromUrl("key");
  const res = await fetch(
    `${baseURL}/v1/support/articles/search?s=${searchKey}`,
  );
  const response = await res.json();
  console.log(response);
  loader.style.display = "none";
  searchTitle.innerHTML = `${searchKey}`;

  breadcrumb.innerHTML = `نتایچ جستجوی ${searchKey}`;
  if (response.data.articles.length) {
    response.data.articles.forEach((article) => {
      searchResult.insertAdjacentHTML(
        "beforeend",
        `
        <a href="/pages/support/article.html?id=${article._id}">
            <div>
              <p>${article.title}</p>
            </div>
            <i class="bi bi-chevron-left"></i>
        </a>
        `,
      );
    });
  } else {
    searchResult.innerHTML = `
<img src="/public/images/main/articles.png"/>
<p>نتیجه ای برای جست و جو پیدا نشد</p>
<span>پیشنهاد میکنیم:</span>
<span>نگارش کلمات خود را بررسی کنید</span>
<span>کلمات کلیدی دیگری را امتحان کنید</span>


`;
  }
});
