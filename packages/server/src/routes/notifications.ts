import { Router } from "express";
import { notificationService } from "../lib/services";

const router = Router();

router.get("/", async (req, res) => {
  const userId = (req as any).userId;
  if (!userId) return res.status(401).json({ error: "No user" });
  const notifs = await notificationService.getAll(userId);
  res.json(notifs);
});

router.get("/unread", async (req, res) => {
  const userId = (req as any).userId;
  if (!userId) return res.status(401).json({ error: "No user" });
  const notifs = await notificationService.getUnread(userId);
  res.json(notifs);
});

router.post("/:id/read", async (req, res) => {
  const notif = await notificationService.markRead(req.params.id);
  res.json(notif);
});

router.post("/read-all", async (req, res) => {
  const userId = (req as any).userId;
  await notificationService.markAllRead(userId);
  res.json({ success: true });
});

export default router;
