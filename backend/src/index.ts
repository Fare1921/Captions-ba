import express from "express";

const app = express();
const PORT = 3001;

app.use(express.json());

// Health check: lets us confirm the API is running.
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.listen(PORT, () => {
  console.log(`Captions.ba API running on http://localhost:${PORT}`);
});
