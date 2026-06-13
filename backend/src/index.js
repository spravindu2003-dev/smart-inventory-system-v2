const express = require("express");
const cors = require("cors");
const env = require("./config/env");
const { errorHandler } = require("./utils/errors");

const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/users");
const productRoutes = require("./routes/products");
const saleRoutes = require("./routes/sales");
const dashboardRoutes = require("./routes/dashboard");
const reportRoutes = require("./routes/reports");
const logRoutes = require("./routes/logs");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("SmartInventorySystem Backend v2 is running");
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/products", productRoutes);
app.use("/api/sales", saleRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/logs", logRoutes);

app.use(errorHandler);

app.listen(env.port, () => {
  console.log(`Server running on port ${env.port}`);
});
