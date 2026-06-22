import client from "./client";

export const authApi = {
  login: (username, password) => client.post("/auth/login", { username, password }),
  register: (data) => client.post("/auth/register", data),
  getMe: () => client.get("/auth/me"),
  changePassword: (data) => client.put("/auth/password", data),
};
