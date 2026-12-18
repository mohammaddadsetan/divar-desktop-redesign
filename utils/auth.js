import { baseURL } from "./shared.js";
import {
  deleteFromLocalStorage,
  setToLocalStorage,
  showSwal,
} from "./utils.js";

const numberInput = document.querySelector(".phone_Number_input");
const errorElem = document.querySelector(".step-1-login-form__error");
const errorElem2 = document.querySelector(".step-2-login-form__error");
const loginModal = document.querySelector("#login-modal");
const request_timer = document.querySelector(".request_timer span");
const request_timer_container = document.querySelector(".request_timer");
const resendCodeBtn = document.querySelector(".req_new_code_btn");
const loading_container = document.querySelector("#loading-container");
const optInput = document.querySelector(".code_input");
const user_number_notice = document.querySelector(".user_number_notice");
const submitNumber = async () => {
  loading_container.classList.add("active-login-loader");
  const phoneNumber = numberInput.value;
  const phoneRegex = RegExp(/^(09)[0-9]{9}$/);
  const isValidNumber = phoneRegex.test(phoneNumber);
  if (!isValidNumber) {
    loading_container.classList.remove("active-login-loader");

    errorElem.innerHTML = "شماره تلفن نا معتبر است";
    return false;
  } else {
    errorElem.innerHTML = "";
    const res = await fetch(`${baseURL}/v1/auth/send`, {
      method: "POST",
      headers: { "Content-type": "application/json" },
      body: JSON.stringify({ phone: phoneNumber }),
    });

    if (res.status === 200) {
      loading_container.classList.remove("active-login-loader");

      loginModal.classList.add("active_step_2");
      user_number_notice.innerHTML = phoneNumber;
      let timer = 10;
      request_timer.innerHTML = timer;

      let counter = setInterval(() => {
        timer--;
        request_timer.innerHTML = timer;
        if (timer === 0) {
          clearInterval(counter);
          request_timer_container.style.display = "none";
          resendCodeBtn.style.display = "block";
        }
      }, 1000);
    } else {
      errorElem.innerHTML = "شماره تلفن نا معتبر است";

      loading_container.classList.remove("active-login-loader");
    }
  }
};

const verifyOtp = async () => {
  loading_container.classList.add("active-login-loader");
  const otpValue = optInput.value;
  const optRegex = RegExp(/^\d{4}$/);
  const isValid = optRegex.test(otpValue);
  if (!isValid) {
    loading_container.classList.remove("active-login-loader");

    errorElem2.innerHTML = "کد معتبر نیست";
  } else {
    const res = await fetch(`${baseURL}/v1/auth/verify`, {
      method: "POST",
      headers: { "Content-type": "application/json" },
      body: JSON.stringify({ phone: numberInput.value, otp: otpValue }),
    });
    if (res.status === 200 || res.status === 201) {
      const data = await res.json();
      setToLocalStorage("divar", data.data.token);
      loading_container.classList.remove("active-login-loader");
      errorElem2.innerHTML = "";
      showSwal("ورود با موفقیت انجام شد", "success", "باشه", () => {
        location.reload();
      });
      loginModal.classList.remove("login-modal--active");
      // location.href = "/pages/userPanel/verify.html";
    } else {
      loading_container.classList.remove("active-login-loader");

      errorElem2.innerHTML = "کد معتبر نیست";
    }
  }
};

const resendOptCode = async () => {
  loading_container.classList.add("active-login-loader");
  const phoneNumber = numberInput.value;

  const res = await fetch(`${baseURL}/v1/auth/send`, {
    method: "POST",
    headers: { "Content-type": "application/json" },
    body: JSON.stringify({ phone: phoneNumber }),
  });

  if (res.status === 200) {
    loading_container.classList.remove("active-login-loader");
    request_timer_container.style.display = "flex";
    resendCodeBtn.style.display = "none";
    let timer = 10;
    request_timer.innerHTML = timer;

    let counter = setInterval(() => {
      timer--;
      request_timer.innerHTML = timer;
      if (timer === 0) {
        clearInterval(counter);
        request_timer_container.style.display = "none";
        resendCodeBtn.style.display = "block";
      }
    }, 1000);
  }
};

const logout = async () => {
  showSwal("آیا از خروج مطمعن هستید؟", "warning", ["خیر", "بله"], (result) => {
    if (result) {
      deleteFromLocalStorage("divar");
      showSwal("با موفقیت خارج شدید", "success", "برگشت به صفحه نخست", () => {
        location.href = "/index.html";
      });
    }
  });
};

export { submitNumber, verifyOtp, resendOptCode, logout };
