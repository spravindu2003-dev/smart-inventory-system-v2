import client from "./client";

export const dashboardApi = {
  stats() {
    return client.get("/dashboard/stats");
  },

  lowStock() {
    return client.get("/dashboard/low-stock");
  },

  topProducts() {
    return client.get("/dashboard/top-products");
  },

  revenue() {
    return client.get("/dashboard/revenue");
  },
};
