import api from "./axios";

const crud = (url) => ({
  list: (params) => api.get(url, { params }),
  getOne: (id) => api.get(`${url}/${id}`),
  create: (data) => api.post(url, data),
  update: (id, data) => api.patch(`${url}/${id}`, data),
  remove: (id) => api.delete(`${url}/${id}`),
});

export const authService = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
  logout: () => api.post("/auth/logout"),
  me: () => api.get("/auth/me"),
  changePassword: (data) => api.patch("/auth/password", data),
};

export const classService = crud("/classes");
export const studentService = crud("/students");
export const madrasaService = crud("/madrasas");
export const userService = crud("/users");

export const paymentService = crud("/payments"); // fees aur salary
export const hifzService = crud("/hifz");
export const resultService = { ...crud("/results"), card: (params) => api.get("/results/card", { params }) };
export const accountService = crud("/accounts");
export const noticeService = crud("/notices");
