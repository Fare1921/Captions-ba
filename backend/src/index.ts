
import express from "express";
import { PrismaClient } from "@prisma/client";
import { isValidSrt } from "./srt.js";

const app = express();
const prisma = new PrismaClient();
const PORT = 3001;

app.use(express.json({ limit: "1mb" }));

// Health check: lets us confirm the API is running.
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

function parseRequestId(value: string): number | null {
  const id = Number(value);
  return /^\d+$/.test(value) && id >= 1 && id <= 2147483647 ? id : null;
}

// POST /api/requests/:id/subtitles -> upload subtitles for a request
app.post("/api/requests/:id/subtitles", async (req, res) => {
  const requestId = parseRequestId(req.params.id);

  if (requestId === null) {
    res.status(400).json({ error: "Invalid request ID" });
    return;
  }

  const { srtText, language, volunteerId } = req.body ?? {};

  if (
    typeof volunteerId !== "number" ||
    !Number.isInteger(volunteerId) ||
    volunteerId < 1
  ) {
    res.status(400).json({ error: "Valid volunteerId is required" });
    return;
  }

  // Validate SRT text
  if (typeof srtText !== "string" || !isValidSrt(srtText)) {
    res.status(400).json({ error: "Invalid SRT file" });
    return;
  }

  // Validate language
  if (typeof language !== "string" || language.trim() === "") {
    res.status(400).json({ error: "Language is required" });
    return;
  }

  try {
    // Check if request exists
    const existingRequest = await prisma.request.findUnique({
      where: { id: requestId },
    });

    if (!existingRequest) {
      res.status(404).json({ error: "Request not found" });
      return;
    }

    // Check if user exists and is a volunteer
    const volunteer = await prisma.user.findUnique({
      where: { id: volunteerId },
    });

    if (!volunteer || volunteer.role !== "volunteer") {
      res.status(403).json({ error: "User is not a volunteer" });
      return;
    }

    // Create subtitle
    const subtitle = await prisma.subtitle.create({
      data: {
        srtText,
        language: language.trim(),
        requestId,
        volunteerId,
      },
      include: {
        volunteer: true,
      },
    });

    // Mark request as completed
    await prisma.request.update({
      where: { id: requestId },
      data: { status: "done" },
    });

    res.status(201).json(subtitle);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to upload subtitles" });
  }
});

// GET /api/subtitles/:id -> fetch one subtitle
app.get("/api/subtitles/:id", async (req, res) => {
  const id = parseRequestId(req.params.id);

  if (id === null) {
    res.status(400).json({ error: "Invalid subtitle ID" });
    return;
  }

  try {
    const subtitle = await prisma.subtitle.findUnique({
      where: { id },
      include: {
        request: true,
        volunteer: true,
      },
    });

    if (!subtitle) {
      res.status(404).json({ error: "Subtitle not found" });
      return;
    }

    res.json(subtitle);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch subtitle" });
  }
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
    const user = await prisma.user.create({
      data: { name: name.trim(), role },
    });
    res.status(201).json(user);
  } catch (error) {
    res.status(500).json({ error: "Failed to create user" });
  }
});

// GET /api/requests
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

// GET /api/requests/:id
app.get("/api/requests/:id", async (req, res) => {
  const id = parseRequestId(req.params.id);

  if (id === null) {
    res.status(400).json({ error: "Invalid request ID" });
    return;
  }

  try {
    const request = await prisma.request.findUnique({
      where: { id },
      include: {
        requester: true,
        subtitles: {
          include: {
            volunteer: true,
          },
        },
      },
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

// POST /api/requests
app.post("/api/requests", async (req, res) => {
  const { title, videoUrl, language, category, requesterId, note } =
    req.body ?? {};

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

  if (
    !Number.isInteger(requesterId) ||
    requesterId < 1 ||
    requesterId > 2147483647
  ) {
    res.status(400).json({
      error: "Requester ID must be a positive 32-bit integer",
    });
    return;
  }

  if (note !== undefined && typeof note !== "string") {
    res.status(400).json({ error: "Note must be a string" });
    return;
  }

  try {
    const requester = await prisma.user.findUnique({
      where: { id: requesterId },
    });

    if (!requester) {
      res.status(400).json({ error: "Requester does not exist" });
      return;
    }

    // Only people who need subtitles post requests; volunteers create subtitles.
    if (requester.role !== "viewer") {
      res.status(403).json({ error: "Only viewers can create requests" });
      return;
    }

    const request = await prisma.request.create({
      data: {
        title: title.trim(),
        videoUrl,
        language: language.trim(),
        category,
        requesterId,
        note,
      },
    });

    res.status(201).json(request);
  } catch (error) {
    res.status(500).json({ error: "Failed to create request" });
  }
});

// PATCH /api/requests/:id
app.patch("/api/requests/:id", async (req, res) => {
  const id = parseRequestId(req.params.id);

  if (id === null) {
    res.status(400).json({ error: "Invalid request ID" });
    return;
  }

  const { status } = req.body ?? {};

  if (status !== "open" && status !== "in_progress" && status !== "done") {
    res.status(400).json({
      error: "Status must be open, in_progress or done",
    });
    return;
  }

  try {
    const existing = await prisma.request.findUnique({ where: { id } });

    if (!existing) {
      res.status(404).json({ error: "Request not found" });
      return;
    }

    const request = await prisma.request.update({
      where: { id },
      data: { status },
    });

    res.json(request);
  } catch (error) {
    res.status(500).json({ error: "Failed to update request" });
  }
});

// DELETE /api/requests/:id
app.delete("/api/requests/:id", async (req, res) => {
  const id = parseRequestId(req.params.id);
  const userId = Number(req.query.userId);

  if (id === null) {
    res.status(400).json({ error: "Invalid request ID" });
    return;
  }

  try {
    const request = await prisma.request.findUnique({ where: { id } });

    if (!request) {
      res.status(404).json({ error: "Request not found" });
      return;
    }

    if (request.requesterId !== userId) {
      res.status(403).json({
        error: "Only the owner can delete this request",
      });
      return;
    }

    await prisma.request.delete({ where: { id } });
    res.status(204).end();
  } catch (error) {
    res.status(500).json({ error: "Failed to delete request" });
  }
});

app.listen(PORT, (error) => {
  if (error) {
    console.error(`Could not start server: port ${PORT} is already in use.`);
    process.exit(1);
  }

  console.log(`Captions.ba API running on http://localhost:${PORT}`);
});
