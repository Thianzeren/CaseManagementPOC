import { PrismaClient } from "@prisma/client";
import { DocumentService } from "../services/document-service";
import { AuditService } from "../services/audit-service";

const prisma = new PrismaClient();

describe("DocumentService", () => {
  let docService: DocumentService;
  let caseId: string;
  let officerId: string;

  beforeAll(async () => {
    const auditService = new AuditService(prisma);
    docService = new DocumentService(prisma, auditService);

    const officer = await prisma.user.findFirst({ where: { role: "CASE_OFFICER" } });
    officerId = officer!.id;

    const testCase = await prisma.case.create({
      data: { caseNumber: "DOC-001", title: "Doc Test", createdById: officerId },
    });
    caseId = testCase.id;
  });

  afterAll(async () => {
    await prisma.document.deleteMany({});
    await prisma.auditLog.deleteMany({});
    await prisma.case.deleteMany({});
    await prisma.$disconnect();
  });

  it("should create a generated document record", async () => {
    const doc = await docService.createGenerated({
      caseId,
      title: "Submission Form",
      fileName: "submission-form.pdf",
      content: "<h1>Form</h1>",
      createdById: officerId,
    });
    expect(doc.isGenerated).toBe(true);
    expect(doc.title).toBe("Submission Form");
  });

  it("should list documents for a case", async () => {
    const docs = await docService.getByCase(caseId);
    expect(docs.length).toBe(1);
  });
});
