import { Request, Response, NextFunction } from "express";
import { Prisma } from "@prisma/client";

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction) {
  console.error(err.stack);

  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
    res.status(404).json({ error: "Resource not found" });
    return;
  }

  if (err.name === "NotFoundError") {
    res.status(404).json({ error: err.message });
    return;
  }

  res.status(500).json({ error: err.message });
}
