import { Router } from "express";
import { signatureService } from "../lib/services";
import { prisma } from "../lib/prisma";

const router = Router();

router.get("/document/:documentId", async (req, res) => {
  const sigs = await signatureService.getByDocument(req.params.documentId);
  res.json(sigs);
});

router.post("/", async (req, res) => {
  const userId = (req as any).userId;
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  const { caseId, documentId, signatureData } = req.body;
  const sig = await signatureService.sign({
    caseId, documentId, signedById: userId, role: user.role, signatureData,
  });
  res.status(201).json(sig);
});

export default router;
