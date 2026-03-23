import { Router } from "express";
import { voucherService } from "../lib/services";

const router = Router();

router.get("/case/:caseId", async (req, res) => {
  const vouchers = await voucherService.getByCase(req.params.caseId);
  res.json(vouchers);
});

router.get("/pending", async (_req, res) => {
  const vouchers = await voucherService.getPendingApproval();
  res.json(vouchers);
});

router.post("/", async (req, res) => {
  const userId = (req as any).userId;
  const { caseId, taskId, description, amount, payeeName } = req.body;
  const voucher = await voucherService.create({
    caseId, taskId, description, amount, payeeName, createdById: userId,
  });
  res.status(201).json(voucher);
});

router.post("/:id/submit", async (req, res) => {
  const userId = (req as any).userId;
  const voucher = await voucherService.submitForApproval(req.params.id, userId);
  res.json(voucher);
});

router.post("/:id/approve", async (req, res) => {
  const userId = (req as any).userId;
  const voucher = await voucherService.approve(req.params.id, userId);
  res.json(voucher);
});

router.post("/:id/reject", async (req, res) => {
  const userId = (req as any).userId;
  const voucher = await voucherService.reject(req.params.id, userId, req.body.reason);
  res.json(voucher);
});

router.post("/:id/send-to-finance", async (req, res) => {
  const userId = (req as any).userId;
  const voucher = await voucherService.sendToFinance(req.params.id, userId);
  res.json(voucher);
});

export default router;
