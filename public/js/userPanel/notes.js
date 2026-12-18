import { baseURL, getToken } from "../../../utils/shared.js";
import { differenceBetweenNowAndCreatedAt } from "../../../utils/utils.js";
const emptyContainer = document.querySelector(".empty");
const postsContainer = document.querySelector("#posts-container");
window.addEventListener("load", async () => {
  await fetch(`${baseURL}/v1/user/notes`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  })
    .then((res) => res.json())
    .then((data) => {
      let posts = data.data.posts;

      if (posts.length) {
        postGenerator(posts);
      } else {
        emptyContainer.style.display = "flex";
      }

      window.removePost = (noteId) => {
        showSwal(
          "آیا از حذف مطمئن هستید؟",
          "warning",
          ["خیر", "بله"],
          async (result) => {
            await fetch(`${baseURL}/v1/note/${noteId}`, {
              method: "DELETE",
              headers: { Authorization: `Bearer ${getToken()}` },
            }).then((res) => {
              if (res.status === 200) {
                posts = posts.filter((post) => post.note._id !== noteId);
                if (posts.length) {
                  postGenerator(posts);
                } else {
                  postsContainer.innerHTML = "";
                  emptyContainer.style.display = "flex";
                }
              }
            });
          },
        );
      };
    });
});

const postGenerator = (posts) => {
  postsContainer.innerHTML = "";
  posts.forEach((post) => {
    postsContainer.insertAdjacentHTML(
      "beforeend",
      `
              <div class="post">
                <div>
                  ${post.pics.length ? `<img src="${baseURL}/${post.pics[0].path}" alt="" />` : `<img src="/public/images/main/noPicture.PNG" alt="" />`}
                  <div>
                    <a href="/pages/post.html?id=${post._id}" class="title">${post.title}</a>
                    <p>${differenceBetweenNowAndCreatedAt(post.createdAt)} در ${post.neighborhood.name}</p>
                    <p>${post.note.content}</p>
                  </div>
                  <i class="bi bi-trash" onclick="removePost('${post.note._id}')"></i>
                </div>
              </div>
        `,
    );
  });
};
