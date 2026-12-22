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

app.get("/api/requests", async (req, res) => {
  const { status, language } = req.query;

  try {
    const requests = await prisma.request.findMany({
      where: {
        status: typeof status === "string" ? status : undefined,
        language: typeof language === "string" ? language : undefined,
      },
      orderBy: { createdAt: "desc" },
      include: { requester: true },
    });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch requests" });
  }
});

app.get("/api/requests/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!/^\d+$/.test(req.params.id) || id < 1 || id > 2147483647) {
    res.status(400).json({ error: "Invalid request ID" });
    return;
  }

  try {
    const request = await prisma.request.findUnique({
      where: { id },
      include: { requester: true },
    });
    if (!request) {
      res.status(404).json({ error: "Request not found" });
      return;
    }
    res.json(request);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch request" });
  }
});

app.listen(PORT, (error) => {
  if (error) {
    console.error(`Could not start server: port ${PORT} is already in use.`);
    process.exit(1);
  }
  console.log(`Captions.ba API running on http://localhost:${PORT}`);
});
