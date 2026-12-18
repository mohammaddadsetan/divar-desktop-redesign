import { getCities } from "../../utils/shared.js";
import {
  setToCookie,
  getCityCookie,
  setToLocalStorage,
} from "../../utils/utils.js";

window.addEventListener("load", () => {
  const loader = document.querySelector("#loading-container");
  getCities().then((response) => {
    loader.style.display = "none";

    const cities = response.data.cities;
    const popularCities = cities.filter((city) => city.popular);
    const popularCitiesContainer = document.querySelector("#popular-cities");

    popularCities.forEach((city) => {
      popularCitiesContainer.insertAdjacentHTML(
        "beforeend",
        `  <li class="main__cities-item" onclick="cityClickHandler('${city.name}','${city.id}')">
              <p class="main__cities-link">${city.name}</p>
            </li>`,
      );
    });

    const searchInput = document.querySelector("#search-input");
    const searchCitiesContainer = document.querySelector(
      ".search-result-cities",
    );

    searchInput.addEventListener("keyup", (e) => {
      let inputValue = e.target.value;
      const searchedCities = cities.filter((city) =>
        city.name.startsWith(inputValue),
      );

      if (inputValue && searchedCities.length) {
        searchCitiesContainer.innerHTML = "";

        let searchResult = searchedCities
          .map((city) => {
            return `<li onclick="cityClickHandler('${city.name}','${city.id}')">${city.name}</li>`;
          })
          .join("");
        searchCitiesContainer.innerHTML = searchResult;
        searchCitiesContainer.classList.add("active");
      } else if (inputValue && !searchedCities.length) {
        searchCitiesContainer.innerHTML = "";
        searchCitiesContainer.insertAdjacentHTML(
          "beforeend",
          `<li >شهر مورد نظر یافت نشد</li>`,
        );
      } else {
        searchCitiesContainer.classList.remove("active");
      }
    });
  });
});

window.cityClickHandler = (city, id) => {
  setToCookie(city, id);
  setToLocalStorage("cities", [{ city: city, id, id }]);
  location.href = "/pages/posts.html";
};
