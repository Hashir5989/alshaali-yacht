-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "RevisionEntityType" ADD VALUE 'YACHT_CATEGORY';
ALTER TYPE "RevisionEntityType" ADD VALUE 'YACHT';

-- AlterTable
ALTER TABLE "content_revisions" ADD COLUMN     "yachtCategoryId" TEXT,
ADD COLUMN     "yachtId" TEXT;

-- CreateTable
CREATE TABLE "yacht_categories" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "sourceUrl" TEXT,
    "description" TEXT,
    "featuredImageUrl" TEXT,
    "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "yacht_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "yachts" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "sourceUrl" TEXT,
    "categoryId" TEXT,
    "shortDescription" TEXT,
    "description" TEXT,
    "featuredImageUrl" TEXT,
    "gallery" JSONB,
    "specifications" JSONB,
    "brochureUrl" TEXT,
    "lengthMeters" DOUBLE PRECISION,
    "lengthFeet" DOUBLE PRECISION,
    "beam" TEXT,
    "draft" TEXT,
    "fuelCapacity" TEXT,
    "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "yachts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "yacht_categories_slug_key" ON "yacht_categories"("slug");

-- CreateIndex
CREATE INDEX "yacht_categories_status_sortOrder_idx" ON "yacht_categories"("status", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "yachts_slug_key" ON "yachts"("slug");

-- CreateIndex
CREATE INDEX "yachts_categoryId_status_sortOrder_idx" ON "yachts"("categoryId", "status", "sortOrder");

-- CreateIndex
CREATE INDEX "content_revisions_yachtCategoryId_createdAt_idx" ON "content_revisions"("yachtCategoryId", "createdAt");

-- CreateIndex
CREATE INDEX "content_revisions_yachtId_createdAt_idx" ON "content_revisions"("yachtId", "createdAt");

-- AddForeignKey
ALTER TABLE "content_revisions" ADD CONSTRAINT "content_revisions_yachtCategoryId_fkey" FOREIGN KEY ("yachtCategoryId") REFERENCES "yacht_categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "content_revisions" ADD CONSTRAINT "content_revisions_yachtId_fkey" FOREIGN KEY ("yachtId") REFERENCES "yachts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "yachts" ADD CONSTRAINT "yachts_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "yacht_categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;
