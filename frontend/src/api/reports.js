import client from "./client";

export const reportsApi = {
  summary(range = "daily") {
    return client.get("/reports/summary", { params: { range } });
  },

  inventory() {
    return client.get("/reports/inventory");
  },
};
