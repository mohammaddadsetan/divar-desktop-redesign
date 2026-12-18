const setToCookie = (city, id) => {
  document.cookie = `city=${city};path=/`;
};

const getCityCookie = () => {
  const cookieName = "city=";

  const cookieArray = document.cookie.split("; ");
  let cookieValue = null;

  cookieArray.forEach((cookie) => {
    if (cookie.includes(cookieName)) {
      cookieValue = cookie.substring(cookieName.length);
    }
  });
  return cookieValue;
};

const setToLocalStorage = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

const getFromLocalStorage = (key) => {
  return JSON.parse(localStorage.getItem(key));
};

const deleteFromLocalStorage = (key) => {
  localStorage.removeItem(`${key}`);
};

const setParamToUrl = (key, value) => {
  const url = new URLSearchParams(location.search);
  url.set(key, value);
  window.location.search = url.toString();
};

const getParamFromUrl = (key) => {
  const serchParam = new URLSearchParams(location.search);
  return serchParam.get(key);
};

const deleteParamFromUrl = (key) => {
  const searchParam = new URLSearchParams(location.search);
  searchParam.delete(key);
  window.location.search = searchParam.toString();
};

const differenceBetweenNowAndCreatedAt = (createdAt) => {
  const currentTime = new Date();
  const createdTime = new Date(createdAt);

  const timeDifference = currentTime - createdTime;
  const seconds = Math.floor(timeDifference / 1000);

  if (seconds < 60) {
    return `لحظاتی پیش`;
  } else if (seconds < 3600) {
    const minutes = Math.floor(seconds / 60);
    return `${minutes} دقیقه پیش`;
  } else {
    const hours = Math.floor(seconds / 3600);
    if (hours < 24) {
      return `${hours} ساعت پیش`;
    } else {
      const days = Math.floor(hours / 24);
      return `${days} روز پیش`;
    }
  }

  if (hours < 24) {
    return `${hours} ساعت پیش`;
  } else {
    const days = Math.floor(hours / 24);
    return `${days} روز پیش`;
  }
};

const showSwal = (title, icon, buttons, callback) => {
  swal({
    title,
    icon,
    buttons,
  }).then((result) => callback(result));
};

const showPagination = (
  href,
  totalItem,
  itemPerPage,
  currentPage,
  paginationContainer,
) => {
  paginationContainer.innerHtml = "";
  const pages = Math.ceil(totalItem / itemPerPage);

  for (let i = 1; i < pages + 1; i++) {
    paginationContainer.insertAdjacentHTML(
      "beforeend",
      `
  <li class="${i === Number(currentPage) ? "active" : ""}">
  <a href="${href}?page=${i}">${i}</a>
  </li>
  
  `,
    );
  }
};

export {
  showPagination,
  setToCookie,
  getCityCookie,
  setToLocalStorage,
  getFromLocalStorage,
  setParamToUrl,
  getParamFromUrl,
  deleteParamFromUrl,
  differenceBetweenNowAndCreatedAt,
  showSwal,
  deleteFromLocalStorage,
};
