import { Router } from "express";
import { caseService, auditService } from "../lib/services";
import { CaseStatus } from "@prisma/client";

const router = Router();

router.get("/", async (req, res) => {
  const status = req.query.status as CaseStatus | undefined;
  const cases = await caseService.listCases(status);
  res.json(cases);
});

router.get("/:id", async (req, res) => {
  const c = await caseService.getById(req.params.id);
  if (!c) return res.status(404).json({ error: "Case not found" });
  res.json(c);
});

router.post("/", async (req, res) => {
  const userId = (req as any).userId;
  if (!userId) return res.status(401).json({ error: "No user" });
  const { title, description } = req.body;
  const newCase = await caseService.createCase({ title, description, createdById: userId });
  res.status(201).json(newCase);
});

router.post("/:id/advance-stage", async (req, res) => {
  const userId = (req as any).userId;
  const { stageNumber } = req.body;
  const advanced = await caseService.tryAdvanceStage(req.params.id, stageNumber, userId);
  res.json({ advanced });
});

router.get("/:id/audit", async (req, res) => {
  const logs = await auditService.getByCaseId(req.params.id);
  res.json(logs);
});

export default router;
