import { getFromLocalStorage, getParamFromUrl } from "./utils.js";

const baseURL = "https://divarapi.liara.run";

const getCities = async () => {
  const res = await fetch(`${baseURL}/v1/location`);
  const data = await res.json();

  return data;
};

const getSocials = async () => {
  const res = await fetch(`${baseURL}/v1/social`);
  const data = await res.json();
  return data;
};

const getPosts = async (citiesIds) => {
  let url = `${baseURL}/v1/post/?city=${citiesIds}`;

  let categoryId = getParamFromUrl("categoryId");
  let search = getParamFromUrl("search");
  if (categoryId) {
    url += `&categoryId=${categoryId}`;
  }
  if (search) {
    url += `&search=${search}`;
  }

  const res = await fetch(url);
  const data = await res.json();
  return data;
};

const getCategory = async () => {
  const res = await fetch(`${baseURL}/v1/category`);
  const response = await res.json();
  return response.data.categories;
};

const getLocations = async () => {
  const res = await fetch(`${baseURL}/v1/location`);
  const response = await res.json();
  return response.data;
};

const getPostDetails = async () => {
  const postId = getParamFromUrl("id");
  const token = getToken();
  const res = await fetch(`${baseURL}/v1/post/${postId}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  const data = await res.json();
  return data.data.post;
};

const getToken = () => {
  const token = getFromLocalStorage("divar");

  return token;
};

const isLogin = async () => {
  const token = getToken();
  if (token) {
    const res = await fetch(`${baseURL}/v1/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.status === 200) {
      return true;
    } else {
      return false;
    }
  } else {
    return false;
  }
};

const getMe = async () => {
  const token = getToken();

  const res = await fetch(`${baseURL}/v1/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  const data = await res.json();

  return data.data.user;
};

const getArticlesByCategory = async () => {
  const res = await fetch(`${baseURL}/v1/support/category-articles`);
  const response = await res.json();
  return response.data.categories;
};

const getArticleById = async (id) => {
  const res = await fetch(`${baseURL}/v1/support/articles/${id}`);
  const response = await res.json();
  return response.data.article;
};

const getRelativeArticles = async (id) => {
  const res = await fetch(`${baseURL}/v1/support/categories/${id}/articles`);
  const response = await res.json();

  return response.data;
};

const getAllCategories = async () => {
  const res = await fetch(`${baseURL}/v1/support/category-articles`);
  const response = await res.json();
  return response.data.categories;
};

const getCategories = async () => {
  const res = await fetch(`${baseURL}/v1/category`);
  const response = await res.json();
  return response.data.categories;
};
export {
  baseURL,
  getCities,
  getSocials,
  getPosts,
  getCategory,
  getLocations,
  getPostDetails,
  isLogin,
  getToken,
  getMe,
  getArticlesByCategory,
  getArticleById,
  getRelativeArticles,
  getAllCategories,
  getCategories,
};
