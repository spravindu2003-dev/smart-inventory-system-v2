import client from "./client";

export const productsApi = {
  list(params) {
    return client.get("/products", { params });
  },

  get(id) {
    return client.get(`/products/${id}`);
  },

  create(data) {
    return client.post("/products", data);
  },

  update(id, data) {
    return client.put(`/products/${id}`, data);
  },

  remove(id) {
    return client.delete(`/products/${id}`);
  },

  restore(id) {
    return client.patch(`/products/${id}/restore`);
  },
};
