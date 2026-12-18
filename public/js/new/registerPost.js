import { baseURL, getLocations, getToken } from "../../../utils/shared.js";
import { getParamFromUrl, showSwal } from "../../../utils/utils.js";
const title = document.querySelector(".category_details p");
const loader = document.querySelector("#loading-container");
const dynamicFieldsContainer = document.querySelector("#dynamic-fields");
const citySelectBox = document.querySelector("#city-select");
const neighborhoodSelectBox = document.querySelector("#neighborhood-select");
const registerBtn = document.querySelector("#register-btn");
const postTitleInput = document.querySelector("#post-title-input");
const postDescriptionTextarea = document.querySelector(
  "#post-description-textarea",
);
const postPriceInput = document.querySelector("#post-price-input");
const exchangeCheckbox = document.querySelector("#exchange-checkbox");

let dynamicFieldsObject = {};
const categoryId = getParamFromUrl("id");

window.addEventListener("load", async () => {
  const res = await fetch(`${baseURL}/v1/category/sub/${categoryId}`);
  const data = await res.json();
  const categories = data.data.category;
  title.innerHTML = categories.title;

  categories.productFields.forEach((field) => {
    dynamicFieldsObject[field.slug] = null;
    dynamicFieldsContainer.insertAdjacentHTML(
      "beforeend",
      `
        ${
          field.type === "selectbox"
            ? `
                <div class="group">
                  <p class="field-title">${field.name}</p>
                  <div class="field-box">
                    <select required="required" onchange="fieldChangeHandler('${
                      field.slug
                    }', event.target.value)">
                      <option value="default">انتخاب</option>
                      ${field.options.map(
                        (option) =>
                          `<option value="${option}">${option}</option>`,
                      )}
                    </select>
                    <svg>
                      <use xlink:href="#select-arrow-down"></use>
                    </svg>
                  </div>
                  <svg class="sprites">
                    <symbol id="select-arrow-down" viewbox="0 0 10 6">
                      <polyline points="1 1 5 5 9 1"></polyline>
                    </symbol>
                  </svg>
                </div>
              `
            : `
                <div class="group checkbox-group">
                  <input class="checkbox" type="checkbox" onchange="fieldChangeHandler('${field.slug}', event.target.checked)" />
                  <p>${field.name}</p>
                </div>          
              `
        }
      `,
    );
  });

  getLocations().then((data) => {
    loader.style.display = "none";

    const sortedCities = data.cities.sort((a, b) =>
      a.name.localeCompare(b.name, "fa"),
    );

    sortedCities.forEach((city) => {
      citySelectBox.insertAdjacentHTML(
        "beforeend",
        `
        <option value="${city.id}-${city.name}" >${city.name}</option>
        `,
      );
    });

    neighborhoodSelectBox.insertAdjacentHTML(
      "beforeend",
      `
           <option value="default">انتخاب محله</option>

          `,
    );

    citySelectBox.addEventListener("change", (e) => {
      neighborhoodSelectBox.innerHTML =
        "<option value='default'>انتخاب محله</option>";
      const cityId = e.target.value.split("-")[0];

      const neighborhoods = data.neighborhoods.filter(
        (neighborhood) => neighborhood.city_id == cityId,
      );

      if (neighborhoods.length) {
        neighborhoods.forEach((neighborhood) => {
          neighborhoodSelectBox.insertAdjacentHTML(
            "beforeend",
            `
           <option value="${neighborhood.id}">${neighborhood.name}</option>

          `,
          );
        });
      } else {
        neighborhoodSelectBox.insertAdjacentHTML(
          "beforeend",
          `
           <option value="default">محله ای برای این شهر ثبت نشده</option>

          `,
        );
      }
    });
  });
});

window.fieldChangeHandler = (slug, data) => {
  dynamicFieldsObject[slug] = data;
};
let pics = [];

const uploader = document.querySelector("#uploader");
uploader.addEventListener("change", (e) => {
  const file = e.target.files[0];

  if (
    file.type === "image/png" ||
    file.type === "image/jpg" ||
    file.type === "image/jpeg"
  ) {
    pics.push(file);
    generatePics(pics);
  } else {
    showSwal("فرمت اشتباه است", "error", "تلاش مجدد", () => {});
  }
});

async function generatePics(pics) {
  const imagesContainer = document.querySelector("#images-container");
  imagesContainer.innerHTML = "";
  pics.map((pic) => {
    let reader = new FileReader();
    reader.onloadend = function () {
      let src = reader.result;
      imagesContainer.insertAdjacentHTML(
        "beforeend",
        `
        <div class="image-box">
        <div onclick="deletePic('${pic.name}')">
        
        <i class="bi bi-trash"></i>
        
        </div>
        <img src="${src}" alt="post-image"/>
        
        </div>
        `,
      );
    };
    reader.readAsDataURL(pic);
  });
}

window.deletePic = (picName) => {
  pics = pics.filter((pic) => pic.name !== picName);
  generatePics(pics);
};
let mapView = { x: 35.715298, y: 51.404343 };

registerBtn.addEventListener("click", async () => {
  let isDynamicFieldsComplete = true;

  for (var field in dynamicFieldsObject) {
    if (
      dynamicFieldsObject[field] === null ||
      dynamicFieldsObject[field] === "default"
    ) {
      isDynamicFieldsComplete = false;
    }
  }

  if (
    isDynamicFieldsComplete &&
    citySelectBox.value !== "default" &&
    neighborhoodSelectBox.value !== "default" &&
    postTitleInput.value.trim() &&
    postDescriptionTextarea.value.trim() &&
    postPriceInput.value.trim()
  ) {
    const formData = new FormData();
    formData.append("city", citySelectBox.value.split("-")[0]);
    formData.append("neighborhood", neighborhoodSelectBox.value);
    formData.append("title", postTitleInput.value);
    formData.append("description", postDescriptionTextarea.value);
    formData.append("price", postPriceInput.value);
    formData.append("exchange", exchangeCheckbox.checked);
    formData.append("map", JSON.stringify(mapView));
    formData.append("categoryFields", JSON.stringify(dynamicFieldsObject));
    pics.forEach((pic) => {
      formData.append("pics", pic);
    });

    const res = await fetch(`${baseURL}/v1/post/${categoryId}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
      body: formData,
    });

    if (res.status === 201) {
      showSwal(
        "آگهی مورد نظر با موفقیت در صف انتشار قرار گرفت",
        "success",
        "اوکی",
        () => {
          location.href = "/pages/userPanel/posts.html";
        },
      );
    }
  } else {
    showSwal("لطفا تمام فیلد هارا پر کنید", "error", "بررسی مجدد", () => {});
  }
});
