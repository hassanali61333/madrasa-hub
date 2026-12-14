import axios from "axios";

const instance = axios.create({
  baseURL: "/api",
  timeout: 30000,
});

instance.interceptors.response.use(
  (res) => res.data,
  (err) => Promise.reject(new Error(err.response?.data?.error || "server"))
);

export default instance;