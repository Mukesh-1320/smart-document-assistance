import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api",

  withCredentials: true,

  headers: {
    "X-SmartDocs-Request": "XMLHttpRequest",
  },
});

export default api;