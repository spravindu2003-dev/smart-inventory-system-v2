import client from "./client";

export const authApi = {
  login(username, password) {
    return client.post("/auth/login", { username, password });
  },

  register(data) {
    return client.post("/auth/register", data);
  },

  getMe() {
    return client.get("/auth/me");
  },

  changePassword(currentPassword, newPassword) {
    return client.put("/auth/password", { currentPassword, newPassword });
  },
};
