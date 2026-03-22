import "express-async-errors";
import express from "express";
import cors from "cors";
import { errorHandler } from "./middleware/error-handler";
import { currentUser } from "./middleware/current-user";

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());
  app.use(currentUser);

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  // Routes will be mounted here in Task 12

  app.use(errorHandler);

  return app;
}
