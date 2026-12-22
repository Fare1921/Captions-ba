import express from "express";
import { Prisma, PrismaClient } from "@prisma/client";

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

function parseRequestId(value: string): number | null {
  const id = Number(value);
  return /^\d+$/.test(value) && id >= 1 && id <= 2147483647 ? id : null;
}

app.get("/api/requests/:id", async (req, res) => {
  const id = parseRequestId(req.params.id);
  if (id === null) {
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

app.post("/api/requests", async (req, res) => {
  const { title, videoUrl, language, category, requesterId, note } = req.body ?? {};

  if (typeof title !== "string" || title.trim().length < 3) {
    res.status(400).json({ error: "Title must have at least 3 characters" });
    return;
  }
  if (typeof videoUrl !== "string" || !videoUrl.startsWith("http")) {
    res.status(400).json({ error: "Video URL must start with http" });
    return;
  }
  if (typeof language !== "string" || !language.trim()) {
    res.status(400).json({ error: "Language must be a non-empty string" });
    return;
  }
  if (category !== "lecture" && category !== "news" && category !== "youtube") {
    res.status(400).json({ error: "Category must be lecture, news or youtube" });
    return;
  }
  if (!Number.isInteger(requesterId) || requesterId < 1 || requesterId > 2147483647) {
    res.status(400).json({ error: "Requester ID must be a positive 32-bit integer" });
    return;
  }
  if (note !== undefined && typeof note !== "string") {
    res.status(400).json({ error: "Note must be a string" });
    return;
  }

  try {
    const request = await prisma.request.create({
      data: { title: title.trim(), videoUrl, language: language.trim(), category, requesterId, note },
    });
    res.status(201).json(request);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
      res.status(400).json({ error: "Requester does not exist" });
      return;
    }
    res.status(500).json({ error: "Failed to create request" });
  }
});

app.patch("/api/requests/:id", async (req, res) => {
  const id = parseRequestId(req.params.id);
  if (id === null) {
    res.status(400).json({ error: "Invalid request ID" });
    return;
  }

  const { status } = req.body ?? {};
  if (status !== "open" && status !== "in_progress" && status !== "done") {
    res.status(400).json({ error: "Status must be open, in_progress or done" });
    return;
  }

  try {
    const request = await prisma.request.update({ where: { id }, data: { status } });
    res.json(request);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      res.status(404).json({ error: "Request not found" });
      return;
    }
    res.status(500).json({ error: "Failed to update request" });
  }
});

// Ownership checks require an authenticated user.
app.delete("/api/requests/:id", async (req, res) => {
  const id = parseRequestId(req.params.id);
  if (id === null) {
    res.status(400).json({ error: "Invalid request ID" });
    return;
  }

  try {
    await prisma.request.delete({ where: { id } });
    res.status(204).end();
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      res.status(404).json({ error: "Request not found" });
      return;
    }
    res.status(500).json({ error: "Failed to delete request" });
  }
});

// express.json() rejects malformed bodies before the route handler runs.
const requestBodyError: express.ErrorRequestHandler = (error, req, res, next) => {
  const create = req.method === "POST" && /^\/api\/requests\/?$/i.test(req.path);
  const update = req.method === "PATCH" && /^\/api\/requests\/[^/]+\/?$/i.test(req.path);
  if ((create || update) && error.type === "entity.parse.failed") {
    res.status(400).json({ error: "Request body must be a valid JSON object" });
    return;
  }
  next(error);
};
app.use(requestBodyError);

app.listen(PORT, (error) => {
  if (error) {
    console.error(`Could not start server: port ${PORT} is already in use.`);
    process.exit(1);
  }
  console.log(`Captions.ba API running on http://localhost:${PORT}`);
});
