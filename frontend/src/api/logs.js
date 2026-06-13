import client from "./client";

export const logsApi = {
  list(params) {
    return client.get("/logs", { params });
  },
};
