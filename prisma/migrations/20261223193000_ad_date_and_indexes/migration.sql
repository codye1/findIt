-- AlterTable
ALTER TABLE "Ad" ALTER COLUMN "eventDate" SET DATA TYPE DATE;

-- CreateIndex
CREATE INDEX "Ad_ownerId_idx" ON "Ad"("ownerId");

-- CreateIndex
CREATE INDEX "Ad_eventDate_createdAt_idx" ON "Ad"("eventDate", "createdAt");
