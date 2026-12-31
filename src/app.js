const dotenv = require("dotenv");
dotenv.config();
const express = require("express");
const sessionConfig = require("./config/session");

const app = express();

app.use(express.json());


// Session middleware must run before routes.
app.use(sessionConfig);

const authRoutes = require("./routes/auth.routes");
const categoryRoutes = require("./routes/category.routes")
const subcategoryRoutes = require("./routes/subcategory.routes")
const merchantRoutes = require("./routes/merchant.routes")
app.use("/api/auth", authRoutes);
app.use("/api/category", categoryRoutes);
app.use("/api/subcategory",subcategoryRoutes );
app.use("/api/merchant",merchantRoutes );

const errorMiddleware = require("./middlewares/error.middleware");
app.use((req, res) => {
  res.status(404).json({
    success: false,
    statusCode: 404,
    message: "Route not found",
  });
});
app.use(errorMiddleware);

module.exports = app;