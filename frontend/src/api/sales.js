import client from "./client";

export const salesApi = {
  list(params) {
    return client.get("/sales", { params });
  },

  get(id) {
    return client.get(`/sales/${id}`);
  },

  create(productId, quantity) {
    return client.post("/sales", { productId, quantity });
  },

  undo(id) {
    return client.post(`/sales/${id}/undo`);
  },
};
