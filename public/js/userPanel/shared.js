import { logout } from "../../../utils/auth.js";
import { getMe, isLogin } from "../../../utils/shared.js";
const sidebarPhoneNumber = document.querySelector("#sidebar-phone-number");
const logoutBtn = document.querySelector("#logout-btn");
window.addEventListener("load", async () => {
  const isUserLogin = await isLogin();

  if (isUserLogin) {
    getMe().then((data) => {
      sidebarPhoneNumber.innerHTML = `تلفن :  ${data.phone}`;
    });
  } else {
    location.href = "/pages/posts.html";
  }
});

logoutBtn.addEventListener("click", () => {
  logout();
});
