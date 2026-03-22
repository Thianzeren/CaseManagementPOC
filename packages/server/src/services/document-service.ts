import { PrismaClient, Document } from "@prisma/client";
import { AuditService } from "./audit-service";
import fs from "fs/promises";
import path from "path";

interface UploadInput {
  caseId: string;
  title: string;
  fileName: string;
  fileType: string;
  filePath: string;
  fileSize: number;
  uploadedBy: string;
}

interface GenerateInput {
  caseId: string;
  title: string;
  fileName: string;
  content: string;
  createdById: string;
}

export class DocumentService {
  constructor(
    private prisma: PrismaClient,
    private audit: AuditService
  ) {}

  async upload(input: UploadInput): Promise<Document> {
    const doc = await this.prisma.document.create({
      data: {
        caseId: input.caseId,
        title: input.title,
        fileName: input.fileName,
        fileType: input.fileType,
        filePath: input.filePath,
        fileSize: input.fileSize,
        uploadedBy: input.uploadedBy,
        isGenerated: false,
      },
    });
    await this.audit.log({
      action: "DOCUMENT_UPLOADED",
      performedById: input.uploadedBy,
      caseId: input.caseId,
      details: { documentId: doc.id, fileName: input.fileName },
    });
    return doc;
  }

  async createGenerated(input: GenerateInput): Promise<Document> {
    const uploadDir = path.resolve("./uploads", input.caseId);
    await fs.mkdir(uploadDir, { recursive: true });

    const filePath = path.join(uploadDir, input.fileName);
    await fs.writeFile(filePath, input.content);
    const stats = await fs.stat(filePath);

    const doc = await this.prisma.document.create({
      data: {
        caseId: input.caseId,
        title: input.title,
        fileName: input.fileName,
        fileType: "text/html",
        filePath,
        fileSize: stats.size,
        uploadedBy: input.createdById,
        isGenerated: true,
      },
    });
    await this.audit.log({
      action: "DOCUMENT_GENERATED",
      performedById: input.createdById,
      caseId: input.caseId,
      details: { documentId: doc.id, title: input.title },
    });
    return doc;
  }

  async getByCase(caseId: string): Promise<Document[]> {
    return this.prisma.document.findMany({
      where: { caseId },
      include: { signatures: { include: { signedBy: true } } },
      orderBy: { createdAt: "desc" },
    });
  }

  async getById(id: string): Promise<Document | null> {
    return this.prisma.document.findUnique({
      where: { id },
      include: { signatures: { include: { signedBy: true } } },
    });
  }
}
