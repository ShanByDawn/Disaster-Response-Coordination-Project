const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const healthRoutes = require("./routes/healthRoutes");
const reportRoutes = require("./routes/reportRoutes");
const resourceRoutes = require("./routes/resourceRoutes");
const residentTaskRoutes = require("./routes/residentTaskRoutes");
const taskRoutes = require("./routes/taskRoutes");

const app = express();

app.use(cors({
  origin(origin, callback) {
    const configuredOrigin = process.env.CLIENT_ORIGIN || "http://localhost:5173";
    let isLocalDevelopmentOrigin = false;

    if (origin) {
      try {
        const url = new URL(origin);
        isLocalDevelopmentOrigin =
          url.protocol === "http:" &&
          ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
      } catch {
        isLocalDevelopmentOrigin = false;
      }
    }

    if (!origin || origin === configuredOrigin || isLocalDevelopmentOrigin) {
      callback(null, true);
      return;
    }

    callback(new Error("Origin is not allowed by CORS."));
  },
}));
app.use(express.json({ limit: "20kb" }));
app.use((req, res, next) => {
  if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
    req.body = {};
  }
  next();
});
app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/resources", resourceRoutes);
app.use("/api/resident-tasks", residentTaskRoutes);
app.use("/api/tasks", taskRoutes);

app.get("/", (req, res) => {
  res.json({ success: true, message: "Disaster Response Coordination API" });
});

app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found." });
});

app.use((error, req, res, next) => {
  console.error(error);
  const status = error.status || 500;
  res.status(error.status || 500).json({
    success: false,
    message: status === 400 ? "Request body must be valid JSON." : "Something went wrong.",
  });
});

module.exports = app;
