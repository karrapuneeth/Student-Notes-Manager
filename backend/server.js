require("dotenv").config();

const cors = require("cors");
const express = require("express");
const connectDatabase = require("./config/db");
const noteRoutes = require("./routes/noteRoutes");

const app = express();
const port = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173"
  })
);
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "Smart Student Notes Manager API" });
});
app.use("/api/notes", noteRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "API route not found." });
});

app.use((error, req, res, next) => {
  if (error.name === "ValidationError") {
    const messages = Object.values(error.errors).map((item) => item.message);
    return res.status(400).json({ message: messages.join(" ") });
  }

  
  if (error.name === "CastError") {
    return res.status(400).json({ message: "Invalid note data." });
  }

  console.error(error);
  res.status(500).json({ message: "Something went wrong on the server." });
});

async function startServer() {
  try {
    // Start accepting requests only after MongoDB is ready.
    await connectDatabase();
    app.listen(port, () => {
      console.log(`Smart Student Notes Manager API listening on port ${port}.`);
    });
  } catch (error) {
    console.error(`Unable to start API: ${error.message}`);
    process.exitCode = 1;
  }
}

startServer();
