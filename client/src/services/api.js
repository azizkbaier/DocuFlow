import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:3000/api/v1",
});

API.interceptors.request.use(
  (req) => {
    const token = JSON.parse(localStorage.getItem("auth"));
    if (token) {
      req.headers.Authorization = `Bearer ${token}`;
    }
    return req;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default API;

// Admin helper endpoints
export const adminApi = {
  getStats: () => axios.get("http://localhost:3000/api/admin/stats", { headers: buildHeaders() }),
  listUsers: (role) => axios.get("http://localhost:3000/api/admin/users", { params: role ? { role } : {}, headers: buildHeaders() }),
  createUser: (payload) => axios.post("http://localhost:3000/api/admin/users", payload, { headers: buildHeaders() }),
  updateUser: (id, payload) => axios.put(`http://localhost:3000/api/admin/users/${id}`, payload, { headers: buildHeaders() }),
  deleteUser: (id) => axios.delete(`http://localhost:3000/api/admin/users/${id}`, { headers: buildHeaders() }),
};

function buildHeaders() {
  const raw = localStorage.getItem("auth");
  const token = raw ? JSON.parse(raw) : null;
  return token ? { Authorization: `Bearer ${token}` } : {};
}
