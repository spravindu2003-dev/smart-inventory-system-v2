import client from "./client";

export const usersApi = {
  list: () => client.get("/users"),
  get: (id) => client.get(`/users/${id}`),
  update: (id, data) => client.put(`/users/${id}`, data),
  remove: (id) => client.delete(`/users/${id}`),
};
