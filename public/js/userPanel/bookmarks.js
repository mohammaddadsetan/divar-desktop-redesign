import { baseURL, getToken } from "../../../utils/shared.js";
import {
  differenceBetweenNowAndCreatedAt,
  getParamFromUrl,
  showPagination,
  showSwal,
} from "../../../utils/utils.js";
import { removeFromBookmark } from "../shared.js";

const postsContainer = document.querySelector("#posts-container");
const emptyContainer = document.querySelector(".empty");
const loader = document.querySelector("#loading-container");
const paginationContainer = document.querySelector(".pagination-items");
window.addEventListener("load", async () => {
  let page = getParamFromUrl("page");
  !page ? (page = 1) : null;
  await fetch(`${baseURL}/v1/user/bookmarks?page=${page}&limit=2`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  })
    .then((res) => res.json())
    .then((data) => {
      loader.style.display = "none";
      let posts = data.data.posts;

      if (posts.length) {
        postGenerator(posts);
      } else {
        emptyContainer.style.display = "flex";
      }

      window.removeBookmark = (postId) => {
        showSwal(
          "آیا از حذف مطمئن هستید؟",
          "warning",
          ["خیر", "بله"],
          (result) => {
            if (result) {
              removeFromBookmark(postId).then((res) => {
                if (res.status === 200) {
                  posts = posts.filter((post) => post._id !== postId);
                  if (posts.length) {
                    postGenerator(posts);
                  } else {
                    postsContainer.innerHTML = "";
                    emptyContainer.style.display = "flex";
                  }
                }
              });
            }
          },
        );
      };

      console.log(data);

      showPagination(
        "/pages/userPanel/bookmarks.html",
        data.data.pagination.totalPosts,
        2,
        page,
        paginationContainer,
      );

      window.sharePost = (postId, postTitle) => {
        navigator.share({
          title: postTitle,
          url: `/pages/post.html?id=${postId}`,
        });
      };
    });
});

const postGenerator = (posts) => {
  postsContainer.innerHTML = "";
  posts.forEach((post) => {
    postsContainer.insertAdjacentHTML(
      `beforeend`,
      `
     <div class="post">
                <div>
                  <div>
                    <a href="/pages/post.html?id=${post._id}" class="title">${post.title}</a>
                    <div>
                      <p>${post.price.toLocaleString()} تومان</p>
                      <p>${differenceBetweenNowAndCreatedAt(post.createdAt)} در ${post.neighborhood.name}</p>
                    </div>
                  </div>

                 ${post.pics.length ? ` <img src="${baseURL}/${post.pics[0].path}" alt="" />` : ` <img src="/public/images/main/noPicture.PNG" alt="" />`}
                </div>
                <div>
                  <button onclick="sharePost('${post._id}','${post.title}')">
                    اشتراک گذاری
                    <i class="bi bi-share"></i>
                  </button>
                  <button onclick="removeBookmark('${post._id}')">
                    حذف نشان
                    <i class="bi bi-trash"></i>
                  </button>
                </div>
    </div>
    
    `,
    );
  });
};
