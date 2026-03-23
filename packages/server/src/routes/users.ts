import { Router } from "express";
import { prisma } from "../lib/prisma";

const router = Router();

router.get("/", async (_req, res) => {
  const users = await prisma.user.findMany({ orderBy: { role: "asc" } });
  res.json(users);
});

router.get("/me", async (req, res) => {
  const userId = (req as any).userId;
  if (!userId) return res.status(401).json({ error: "No user selected" });
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json(user);
});

export default router;
