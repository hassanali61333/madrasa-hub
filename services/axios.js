import axios from "axios";

const instance = axios.create({
  baseURL: "/api",
  timeout: 30000,
});

instance.interceptors.response.use(
  (res) => res.data,
  (err) => {
    // session khatam ya access band: login page par bhejo
    if (err.response?.status === 401) window.location.href = "/login";
    return Promise.reject(new Error(err.response?.data?.error || "server"));
  }
);

export default instance;
