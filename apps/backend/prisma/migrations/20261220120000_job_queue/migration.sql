-- AlterEnum
ALTER TYPE "JobState" ADD VALUE 'queued' BEFORE 'running';

-- DropIndex
DROP INDEX "job_kind_startedAt_idx";

-- AlterTable
ALTER TABLE "job" ADD COLUMN "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ALTER COLUMN "state" DROP DEFAULT,
ALTER COLUMN "startedAt" DROP NOT NULL,
ALTER COLUMN "startedAt" DROP DEFAULT;

UPDATE "job" SET "createdAt" = "startedAt" WHERE "startedAt" IS NOT NULL;

-- CreateIndex
CREATE INDEX "job_kind_createdAt_idx" ON "job"("kind", "createdAt");

-- CreateIndex
CREATE INDEX "job_state_createdAt_idx" ON "job"("state", "createdAt");
