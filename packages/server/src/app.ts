import "express-async-errors";
import express from "express";
import cors from "cors";
import { errorHandler } from "./middleware/error-handler";
import { currentUser } from "./middleware/current-user";
import usersRouter from "./routes/users";
import casesRouter from "./routes/cases";
import tasksRouter from "./routes/tasks";
import vouchersRouter from "./routes/vouchers";
import documentsRouter from "./routes/documents";
import signaturesRouter from "./routes/signatures";
import notificationsRouter from "./routes/notifications";

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());
  app.use(currentUser);

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.use("/api/users", usersRouter);
  app.use("/api/cases", casesRouter);
  app.use("/api/tasks", tasksRouter);
  app.use("/api/vouchers", vouchersRouter);
  app.use("/api/documents", documentsRouter);
  app.use("/api/signatures", signaturesRouter);
  app.use("/api/notifications", notificationsRouter);

  app.use(errorHandler);

  return app;
}
