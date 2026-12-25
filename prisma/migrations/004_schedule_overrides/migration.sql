-- AlterTable
ALTER TABLE "Contract" ADD COLUMN "scheduleOverrides" JSONB NOT NULL DEFAULT '[]';
