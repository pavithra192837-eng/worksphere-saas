-- CreateEnum
CREATE TYPE "DailyReportStatus" AS ENUM ('DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'REVISION_REQUESTED');

-- CreateEnum
CREATE TYPE "SOPStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'INACTIVE');

-- CreateTable
CREATE TABLE "DailyReport" (
    "id" UUID NOT NULL,
    "employeeId" UUID NOT NULL,
    "companyId" UUID NOT NULL,
    "reportDate" DATE NOT NULL,
    "workSummary" TEXT NOT NULL,
    "tasksCompleted" TEXT NOT NULL,
    "workInProgress" TEXT,
    "pendingTasks" TEXT,
    "challenges" TEXT,
    "additionalComments" TEXT,
    "status" "DailyReportStatus" NOT NULL DEFAULT 'DRAFT',
    "managerFeedback" TEXT,
    "reviewedBy" UUID,
    "reviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DailyReport_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SOP" (
    "id" UUID NOT NULL,
    "companyId" UUID NOT NULL,
    "departmentId" UUID,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "instructions" TEXT NOT NULL,
    "status" "SOPStatus" NOT NULL DEFAULT 'DRAFT',
    "createdBy" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SOP_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SOPChecklistItem" (
    "id" UUID NOT NULL,
    "sopId" UUID NOT NULL,
    "description" TEXT NOT NULL,
    "order" INTEGER NOT NULL,

    CONSTRAINT "SOPChecklistItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SOPAcknowledgement" (
    "id" UUID NOT NULL,
    "sopId" UUID NOT NULL,
    "employeeId" UUID NOT NULL,
    "acknowledgedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SOPAcknowledgement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SOPChecklistCompletion" (
    "id" UUID NOT NULL,
    "checklistItemId" UUID NOT NULL,
    "employeeId" UUID NOT NULL,
    "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SOPChecklistCompletion_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "DailyReport_companyId_reportDate_idx" ON "DailyReport"("companyId", "reportDate");

-- CreateIndex
CREATE INDEX "DailyReport_employeeId_status_idx" ON "DailyReport"("employeeId", "status");

-- CreateIndex
CREATE INDEX "DailyReport_reviewedBy_idx" ON "DailyReport"("reviewedBy");

-- CreateIndex
CREATE UNIQUE INDEX "DailyReport_employeeId_reportDate_key" ON "DailyReport"("employeeId", "reportDate");

-- CreateIndex
CREATE INDEX "SOP_companyId_status_idx" ON "SOP"("companyId", "status");

-- CreateIndex
CREATE INDEX "SOP_departmentId_idx" ON "SOP"("departmentId");

-- CreateIndex
CREATE INDEX "SOP_createdBy_idx" ON "SOP"("createdBy");

-- CreateIndex
CREATE INDEX "SOPChecklistItem_sopId_idx" ON "SOPChecklistItem"("sopId");

-- CreateIndex
CREATE UNIQUE INDEX "SOPChecklistItem_sopId_order_key" ON "SOPChecklistItem"("sopId", "order");

-- CreateIndex
CREATE INDEX "SOPAcknowledgement_employeeId_idx" ON "SOPAcknowledgement"("employeeId");

-- CreateIndex
CREATE UNIQUE INDEX "SOPAcknowledgement_sopId_employeeId_key" ON "SOPAcknowledgement"("sopId", "employeeId");

-- CreateIndex
CREATE INDEX "SOPChecklistCompletion_employeeId_idx" ON "SOPChecklistCompletion"("employeeId");

-- CreateIndex
CREATE UNIQUE INDEX "SOPChecklistCompletion_checklistItemId_employeeId_key" ON "SOPChecklistCompletion"("checklistItemId", "employeeId");

-- AddForeignKey
ALTER TABLE "DailyReport" ADD CONSTRAINT "DailyReport_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DailyReport" ADD CONSTRAINT "DailyReport_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DailyReport" ADD CONSTRAINT "DailyReport_reviewedBy_fkey" FOREIGN KEY ("reviewedBy") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SOP" ADD CONSTRAINT "SOP_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SOP" ADD CONSTRAINT "SOP_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "Department"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SOP" ADD CONSTRAINT "SOP_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SOPChecklistItem" ADD CONSTRAINT "SOPChecklistItem_sopId_fkey" FOREIGN KEY ("sopId") REFERENCES "SOP"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SOPAcknowledgement" ADD CONSTRAINT "SOPAcknowledgement_sopId_fkey" FOREIGN KEY ("sopId") REFERENCES "SOP"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SOPAcknowledgement" ADD CONSTRAINT "SOPAcknowledgement_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SOPChecklistCompletion" ADD CONSTRAINT "SOPChecklistCompletion_checklistItemId_fkey" FOREIGN KEY ("checklistItemId") REFERENCES "SOPChecklistItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SOPChecklistCompletion" ADD CONSTRAINT "SOPChecklistCompletion_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
