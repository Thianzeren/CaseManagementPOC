import { Router } from "express";
import multer from "multer";
import path from "path";
import { documentService } from "../lib/services";

const upload = multer({
  dest: path.resolve("./uploads/tmp"),
  limits: { fileSize: 10 * 1024 * 1024 },
});

const router = Router();

router.get("/case/:caseId", async (req, res) => {
  const docs = await documentService.getByCase(req.params.caseId);
  res.json(docs);
});

router.get("/:id", async (req, res) => {
  const doc = await documentService.getById(req.params.id);
  if (!doc) return res.status(404).json({ error: "Not found" });
  res.json(doc);
});

router.get("/:id/download", async (req, res) => {
  const doc = await documentService.getById(req.params.id);
  if (!doc) return res.status(404).json({ error: "Not found" });
  res.download(doc.filePath, doc.fileName);
});

router.post("/upload", upload.single("file"), async (req, res) => {
  const userId = (req as any).userId;
  const file = req.file;
  if (!file) return res.status(400).json({ error: "No file" });
  const { caseId, title } = req.body;
  const doc = await documentService.upload({
    caseId,
    title: title || file.originalname,
    fileName: file.originalname,
    fileType: file.mimetype,
    filePath: file.path,
    fileSize: file.size,
    uploadedBy: userId,
  });
  res.status(201).json(doc);
});

router.post("/generate", async (req, res) => {
  const userId = (req as any).userId;
  const { caseId, title, fileName, content } = req.body;
  const doc = await documentService.createGenerated({
    caseId, title, fileName, content, createdById: userId,
  });
  res.status(201).json(doc);
});

export default router;
