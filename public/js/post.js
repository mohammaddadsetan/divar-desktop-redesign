import {
  baseURL,
  getPostDetails,
  getToken,
  isLogin,
} from "../../utils/shared.js";
import {
  differenceBetweenNowAndCreatedAt,
  getFromLocalStorage,
  getParamFromUrl,
  setToLocalStorage,
  showSwal,
} from "../../utils/utils.js";
import { removeFromBookmark, showLoginModal } from "./shared.js";

const loading = document.querySelector("#loading-container");
const postTitle = document.querySelector("#post-title");
const postLocation = document.querySelector("#post-location");
const postDescriptions = document.querySelector("#post-description");
const breadcrumb = document.querySelector("#breadcrumb");
const postInfosList = document.querySelector("#post-infoes-list");
const shareButton = document.querySelector("#share-icon");
const textarea = document.querySelector("#note-textarea");
const postPreview = document.querySelector("#post-preview");
const mainSlider = document.querySelector("#main-slider-wrapper");
const secondSlider = document.querySelector("#secend-slider-wrapper");
const creatorPhoneInfo = document.querySelector("#phone-info-btn");
const bookmarkBtn = document.querySelector("#bookmark-icon-btn");
const bookmarkIcon = document.querySelector(".bi-bookmark");

window.addEventListener("load", () => {
  getPostDetails().then((post) => {
    let bookmarked = null;

    if (post.bookmarked) {
      bookmarked = true;
      bookmarkIcon.style.color = "Red";
    } else {
      bookmarked = false;
    }

    loading.style.display = "none";

    const recentSeens = getFromLocalStorage("recent-seens");
    const isPostSeen = recentSeens?.some((postID) => postID === post._id);

    if (!isPostSeen && recentSeens) {
      setToLocalStorage("recent-seens", [...recentSeens, post._id]);
    } else {
      if (recentSeens) {
        if (!isPostSeen) {
          setToLocalStorage("recent-seens", [...recentSeens, post._id]);
        }
      } else {
        setToLocalStorage("recent-seens", [post._id]);
      }
    }

    postTitle.innerHTML = post.title;
    postLocation.innerHTML = `${differenceBetweenNowAndCreatedAt(post.createdAt)}  در ${post.city.name} ، ${post.neighborhood.name}`;
    postDescriptions.innerHTML = post.description;

    breadcrumb.insertAdjacentHTML(
      "beforeend",
      `
    <li class="main__breadcrumb-item">
    <a class="category-breadcrumb" href="/pages/posts.html?categoryId=${post.breadcrumbs.category._id}">${post.breadcrumbs.category.title}</a>
    <i class="main__breadcrumb-icon bi bi-chevron-left"></i>
    </li>
    <li class="main__breadcrumb-item">
    <a class="category-breadcrumb" href="/pages/posts.html?categoryId=${post.breadcrumbs.category._id}">${post.breadcrumbs.subCategory.title}</a>
    <i class="main__breadcrumb-icon bi bi-chevron-left"></i>
    </li>
    <li class="main__breadcrumb-item">
    <a class="category-breadcrumb" href="/pages/posts.html?categoryId=${post.breadcrumbs.category._id}">${post.breadcrumbs.subSubCategory.title}</a>
    <i class="main__breadcrumb-icon bi bi-chevron-left"></i>
    </li>
    <li class="main__breadcrumb-item">${post.title}</li>
    `,
    );

    postInfosList.insertAdjacentHTML(
      "beforeend",
      `
    <li class="post__info-item">
    <span class="post__info-key">قیمت</span>
    <span class="post__info-value">${post.price.toLocaleString()} تومان</span>
    </li>
    `,
    );

    post.dynamicFields.forEach((field) => {
      postInfosList.insertAdjacentHTML(
        "beforeend",
        `
    <li class="post__info-item">
    <span class="post__info-key">${field.name}</span>
    <span class="post__info-value">${typeof field.data === "boolean" ? (field.data ? "دارد" : "ندارد") : field.data}</span>
    </li>
    `,
      );
    });

    bookmarkBtn.addEventListener("click", async () => {
      const isUserLogin = await isLogin();
      const postId = getParamFromUrl("id");
      if (isUserLogin) {
        if (bookmarked) {
          removeFromBookmark(postId).then((res) => {
            if (res.status === 200) {
              bookmarkIcon.style.color = "gray";
              bookmarked = false;
            }
          });
        } else {
          await fetch(`${baseURL}/v1/bookmark/${postId}`, {
            method: "POST",
            headers: { Authorization: `Bearer ${getToken()}` },
          }).then((res) => {
            if (res.status === 201) {
              bookmarkIcon.style.color = "red";
              bookmarked = true;
            }
          });
        }
      } else {
        showLoginModal();
      }
    });

    shareButton.addEventListener("click", async () => {
      await navigator.share(location.href);
    });

    textarea.addEventListener("focus", () => {
      showLoginModal();
    });

    if (post.note) {
      textarea.value = post.note.content;
    }

    textarea.addEventListener("blur", async () => {
      const isUserLogin = await isLogin();

      const token = getToken();

      if (textarea.value && isUserLogin) {
        if (!post.note) {
          const res = await fetch(`${baseURL}/v1/note`, {
            method: "POST",
            headers: {
              "Content-type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              postId: post._id,
              content: textarea.value.trim(),
            }),
          });
        } else {
          const noteId = post.note._id;
          const res = await fetch(`${baseURL}/v1/note/${noteId}`, {
            method: "PUT",
            headers: {
              "Content-type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              content: textarea.value.trim(),
            }),
          });
        }
      }
    });

    if (post.pics.length) {
      post.pics.forEach((pic) => {
        mainSlider.insertAdjacentHTML(
          "beforeend",
          `
          <div  class='swiper-slide'>
             <img src="${baseURL}/${pic.path}"/>
           </div>
  `,
        );
        secondSlider.insertAdjacentHTML(
          "beforeend",
          `
          <div  class='swiper-slide'>
             <img src="${baseURL}/${pic.path}"/>
           </div>
  `,
        );
      });
    } else {
      postPreview.style.display = "none";
    }

    const mainSliderConfigs = new Swiper(".mySwiper", {
      spaceBetween: 10,
      rewind: true,
      slidesPerView: 4,
      freeMode: true,
      watchSlidesProgress: true,
    });
    const secondSliderConfigs = new Swiper(".mySwiper2", {
      spaceBetween: 10,
      rewind: true,
      navigation: {
        nextEl: ".swiper-button-next",
        prevEl: ".swiper-button-prev",
      },
      thumbs: { swiper: mainSliderConfigs },
    });

    creatorPhoneInfo.addEventListener("click", async () => {
      const isUserLogin = await isLogin();

      if (isUserLogin) {
        showSwal(
          `شماره تماس: ${post.creator.phone}`,
          null,
          "تماس گرفتن",
          () => {},
        );
      } else {
        showLoginModal();
      }
    });
  });
});
