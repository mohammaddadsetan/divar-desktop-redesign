import { baseURL, getMe, getToken } from "../../../utils/shared.js";
import { showSwal } from "../../../utils/utils.js";
const verifiedContainer = document.querySelector("#verify-container");
const number = document.querySelector("#phone-number");
const verifiedBtn = document.querySelector("#verify-btn");
const verifiedInput = document.querySelector("#verify-input");
const verifiedError = document.querySelector("#verify-error");
window.addEventListener("load", () => {
  getMe().then((user) => {
    console.log(user);

    if (user.verified) {
      verifiedContainer.innerHTML = "";
      verifiedContainer.insertAdjacentHTML(
        "beforeend",
        `
    <div class="verified">
       <p>تایید هویت شده</p>
       <span>تایید هویت شما در فروردین 1403 با کد ملی انجام شده .</span>
     <img src="/public/images/main/verified.svg" alt="" width="100" height="100" >
    </div>
    `,
      );
    } else {
      number.innerHTML = user.phone;

      verifiedBtn.addEventListener("click", async () => {
        const nationalCodeRegex = RegExp(/^[0-9]{10}$/);
        const nationalCode = verifiedInput.value.trim();
        const isNationalCodeCorrect = nationalCodeRegex.test(nationalCode);
        if (isNationalCodeCorrect) {
          await fetch(`${baseURL}/v1/user/identity`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${getToken()}`,
            },
            body: JSON.stringify({ nationalCode: nationalCode }),
          }).then((res) => {
            console.log(res);

            if (res.status === 200) {
              verifiedContainer.innerHTML = "";
              verifiedContainer.insertAdjacentHTML(
                "beforeend",
                `
                   <div class="verified">
                      <p>تایید هویت شده</p>
                      <span> .تایید هویت شما در فروردین 1403 با کد ملی انجام شده</span>
                    <img src="/public/images/main/verified.svg" alt="" width="100" height="100" >
                   </div>
    `,
              );
            } else {
              showSwal(
                "کد ملی صحیح نمی باشد",
                "warning",
                "بررسی مجدد",
                () => {},
              );
            }
          });
        } else {
          verifiedError.style.display = "flex";
        }
      });
    }
  });
});
