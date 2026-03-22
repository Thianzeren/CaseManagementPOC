import "dotenv/config";

export const config = {
  port: parseInt(process.env.PORT || "3001", 10),
  databaseUrl: process.env.DATABASE_URL || "postgresql://postgres:postgres@localhost:5432/case_mgmt",
  uploadDir: process.env.UPLOAD_DIR || "./uploads",
};
