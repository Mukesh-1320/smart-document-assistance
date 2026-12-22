import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,

  withCredentials: true,

  headers: {
    "X-SmartDocs-Request": "XMLHttpRequest",
  },
});
console.log("ENV VALUE:", process.env.NEXT_PUBLIC_API_URL);
console.log("AXIOS BASE URL:", api.defaults.baseURL);

export default api;