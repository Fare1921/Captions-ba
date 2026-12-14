import express from "express";

const app = express();
const PORT = 3001;

app.use(express.json());

// Health check: lets us confirm the API is running.
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.listen(PORT, (error) => {
  if (error) {
    console.error(`Could not start server: port ${PORT} is already in use.`);
    process.exit(1);
  }
  console.log(`Captions.ba API running on http://localhost:${PORT}`);
});
