import { PrismaClient, Signature, Role } from "@prisma/client";
import { AuditService } from "./audit-service";

interface SignInput {
  caseId: string;
  documentId: string;
  signedById: string;
  role: Role;
  signatureData: string;
}

export class SignatureService {
  constructor(
    private prisma: PrismaClient,
    private audit: AuditService
  ) {}

  async sign(input: SignInput): Promise<Signature> {
    const signature = await this.prisma.signature.create({
      data: {
        caseId: input.caseId,
        documentId: input.documentId,
        signedById: input.signedById,
        role: input.role,
        signatureData: input.signatureData,
      },
    });
    await this.audit.log({
      action: "DOCUMENT_SIGNED",
      performedById: input.signedById,
      caseId: input.caseId,
      details: { documentId: input.documentId, role: input.role },
    });
    return signature;
  }

  async getByDocument(documentId: string): Promise<Signature[]> {
    return this.prisma.signature.findMany({
      where: { documentId },
      include: { signedBy: true },
      orderBy: { signedAt: "desc" },
    });
  }

  async hasSignature(documentId: string, role: Role): Promise<boolean> {
    const count = await this.prisma.signature.count({
      where: { documentId, role },
    });
    return count > 0;
  }
}
