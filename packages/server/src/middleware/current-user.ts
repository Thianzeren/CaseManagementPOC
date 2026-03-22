import { Request, Response, NextFunction } from "express";

// For POC: role switching via X-User-Id header
export function currentUser(req: Request, _res: Response, next: NextFunction) {
  const userId = req.headers["x-user-id"] as string | undefined;
  if (userId) {
    (req as any).userId = userId;
  }
  next();
}
