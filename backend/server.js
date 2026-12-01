
require("dotenv").config();

const cors = require("cors");
const express = require("express");
const connectDatabase = require("./config/db");
const noteRoutes = require("./routes/noteRoutes");

const app = express();
const port = process.env.PORT || 5000;

// Allow local and deployed frontend URLs
const allowedOrigins = [
  "http://localhost:5173",
  "https://student-notes-manager-delta.vercel.app",
  process.env.CLIENT_URL
].filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
  })
);

app.use(express.json({ limit: "1mb" }));

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    service: "Smart Student Notes Manager API"
  });
});

// Notes routes
app.use("/api/notes", noteRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    message: "API route not found."
  });
});

// Error handler
app.use((error, req, res, next) => {
  if (error.name === "ValidationError") {
    const messages = Object.values(error.errors).map(
      (item) => item.message
    );

    return res.status(400).json({
      message: messages.join(" ")
    });
  }

  if (error.name === "CastError") {
    return res.status(400).json({
      message: "Invalid note data."
    });
  }

  console.error(error);

  res.status(500).json({
    message: "Something went wrong on the server."
  });
});

// Start server
async function startServer() {
  try {
    await connectDatabase();

    app.listen(port, () => {
      console.log(
        `Smart Student Notes Manager API listening on port ${port}.`
      );
    });
  } catch (error) {
    console.error(`Unable to start API: ${error.message}`);
    process.exitCode = 1;
  }
}

startServer();
