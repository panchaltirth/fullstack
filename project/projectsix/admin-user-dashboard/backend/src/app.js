const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const rateLimit = require("express-rate-limit");
const adminRoutes = require("./routes/admin.routes");
const app = express();
const authRoutes = require("./routes/auth.routes");
const profileRoutes = require("./routes/profile.routes");
const multer = require("multer");
const permissionRoutes = require("./routes/permission.routes");
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  }),
);

app.use(helmet());

app.use(
  express.json({
    limit: "1mb",
  }),
);

app.use(
  express.urlencoded({
    extended: true,
  }),
);

app.use(cookieParser());

app.use(morgan("dev"));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
});

app.use("/api", apiLimiter);

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "API is healthy",
    timestamp: new Date().toISOString(),
  });
});
app.use("/api/admin", adminRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/permissions", permissionRoutes);
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
    code: "ROUTE_NOT_FOUND",
  });
});

app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    return res.status(400).json({
      success: false,
      message: error.message,
      code: "MULTER_ERROR",
    });
  }

  if (error.message === "Only JPG, JPEG, PNG and WebP images are allowed") {
    return res.status(400).json({
      success: false,
      message: error.message,
      code: "INVALID_IMAGE_TYPE",
    });
  }

  if (error.message === "Invalid image extension") {
    return res.status(400).json({
      success: false,
      message: error.message,
      code: "INVALID_IMAGE_EXTENSION",
    });
  }

  console.error(error);

  res.status(error.statusCode || 500).json({
    success: false,
    message: error.statusCode ? error.message : "Internal server error",
    code: error.code || "INTERNAL_SERVER_ERROR",
  });
});

module.exports = app;
