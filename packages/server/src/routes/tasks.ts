import { Router } from "express";
import { taskService, reminderService } from "../lib/services";
import { prisma } from "../lib/prisma";
import { TaskStatus } from "@prisma/client";

const router = Router();

router.get("/", async (req, res) => {
  const userId = (req as any).userId;
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return res.status(401).json({ error: "No user" });
  const status = req.query.status as TaskStatus | undefined;
  const tasks = await taskService.getTasksByRole(user.role, status);
  res.json(tasks);
});

router.get("/case/:caseId", async (req, res) => {
  const tasks = await taskService.getTasksByCase(req.params.caseId);
  res.json(tasks);
});

router.post("/:id/complete", async (req, res) => {
  const userId = (req as any).userId;
  const task = await taskService.completeTask(req.params.id, userId);
  res.json(task);
});

router.post("/:id/assign", async (req, res) => {
  const userId = (req as any).userId;
  const { assignToUserId } = req.body;
  const task = await taskService.assignTask(req.params.id, assignToUserId, userId);
  res.json(task);
});

router.post("/check-reminders", async (_req, res) => {
  const count = await reminderService.checkOverdueTasks();
  res.json({ reminded: count });
});

export default router;
