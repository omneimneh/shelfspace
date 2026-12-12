-- A draft can be saved before its poster and IMDb page are known.
-- DropForeignKey
ALTER TABLE "CatalogItem" DROP CONSTRAINT "CatalogItem_coverId_fkey";

-- AlterTable
ALTER TABLE "CatalogItem" ALTER COLUMN "coverId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "Movie" ALTER COLUMN "imdbId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "CatalogItem" ADD CONSTRAINT "CatalogItem_coverId_fkey" FOREIGN KEY ("coverId") REFERENCES "Image"("id") ON DELETE SET NULL ON UPDATE CASCADE;

