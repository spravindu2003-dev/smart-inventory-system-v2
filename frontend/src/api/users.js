import client from "./client";

export const usersApi = {
  list() {
    return client.get("/users");
  },

  get(id) {
    return client.get(`/users/${id}`);
  },

  update(id, data) {
    return client.put(`/users/${id}`, data);
  },

  remove(id) {
    return client.delete(`/users/${id}`);
  },
};
