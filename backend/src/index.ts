import express from "express";
import { PrismaClient } from "@prisma/client";

const app = express();
const prisma = new PrismaClient();
const PORT = 3001;

app.use(express.json());

// Health check: lets us confirm the API is running.
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// GET /api/users -> all users
app.get("/api/users", async (req, res) => {
  try {
    const users = await prisma.user.findMany({ orderBy: { id: "asc" } });
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

// POST /api/users -> create a user from { name, role }
app.post("/api/users", async (req, res) => {
  const { name, role } = req.body ?? {};

  if (typeof name !== "string" || name.trim().length < 2) {
    res.status(400).json({ error: "Name must have at least 2 characters" });
    return;
  }
  if (role !== "viewer" && role !== "volunteer") {
    res.status(400).json({ error: "Role must be viewer or volunteer" });
    return;
  }

  try {
    const user = await prisma.user.create({ data: { name: name.trim(), role } });
    res.status(201).json(user);
  } catch (error) {
    res.status(500).json({ error: "Failed to create user" });
  }
});

app.listen(PORT, (error) => {
  if (error) {
    console.error(`Could not start server: port ${PORT} is already in use.`);
    process.exit(1);
  }
  console.log(`Captions.ba API running on http://localhost:${PORT}`);
});
