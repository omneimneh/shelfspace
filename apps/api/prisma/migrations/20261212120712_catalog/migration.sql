-- CreateEnum
CREATE TYPE "ItemKind" AS ENUM ('MOVIE');

-- CreateEnum
CREATE TYPE "PublishStatus" AS ENUM ('DRAFT', 'PUBLISHED');

-- CreateEnum
CREATE TYPE "Job" AS ENUM ('DIRECTOR', 'WRITER', 'COMPOSER', 'ACTOR');

-- CreateEnum
CREATE TYPE "Access" AS ENUM ('SUBSCRIPTION', 'RENT_OR_BUY');

-- CreateTable
CREATE TABLE "CatalogItem" (
    "id" UUID NOT NULL,
    "kind" "ItemKind" NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "overview" TEXT NOT NULL,
    "status" "PublishStatus" NOT NULL DEFAULT 'DRAFT',
    "glow" TEXT NOT NULL,
    "searchText" TEXT NOT NULL,
    "genreId" UUID NOT NULL,
    "coverId" UUID NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "CatalogItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Genre" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "Genre_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Image" (
    "id" UUID NOT NULL,
    "src" TEXT NOT NULL,
    "width" INTEGER NOT NULL,
    "height" INTEGER NOT NULL,
    "file" TEXT NOT NULL,
    "author" TEXT,
    "source" TEXT NOT NULL,
    "licenseName" TEXT,
    "licenseUrl" TEXT,

    CONSTRAINT "Image_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Person" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "Person_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Credit" (
    "id" UUID NOT NULL,
    "itemId" UUID NOT NULL,
    "personId" UUID NOT NULL,
    "job" "Job" NOT NULL,
    "role" TEXT,
    "position" INTEGER NOT NULL,

    CONSTRAINT "Credit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Movie" (
    "itemId" UUID NOT NULL,
    "minutes" INTEGER,
    "imdbId" TEXT NOT NULL,
    "trailerId" TEXT,
    "countries" TEXT[],
    "rottenTomatoes" INTEGER,
    "metacritic" INTEGER,

    CONSTRAINT "Movie_pkey" PRIMARY KEY ("itemId")
);

-- CreateTable
CREATE TABLE "StreamingService" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "StreamingService_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Offer" (
    "movieId" UUID NOT NULL,
    "serviceId" UUID NOT NULL,
    "countryCode" CHAR(2) NOT NULL,
    "access" "Access" NOT NULL,

    CONSTRAINT "Offer_pkey" PRIMARY KEY ("movieId","countryCode","serviceId","access")
);

-- CreateTable
CREATE TABLE "Feature" (
    "movieId" UUID NOT NULL,
    "hook" TEXT NOT NULL,
    "sceneId" UUID NOT NULL,
    "thumbnailSrc" TEXT NOT NULL,
    "focus" TEXT NOT NULL,
    "focusSmall" TEXT NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "Feature_pkey" PRIMARY KEY ("movieId")
);

-- CreateIndex
CREATE UNIQUE INDEX "CatalogItem_coverId_key" ON "CatalogItem"("coverId");

-- CreateIndex
CREATE INDEX "CatalogItem_kind_status_year_idx" ON "CatalogItem"("kind", "status", "year");

-- CreateIndex
CREATE INDEX "CatalogItem_genreId_idx" ON "CatalogItem"("genreId");

-- CreateIndex
CREATE UNIQUE INDEX "CatalogItem_kind_slug_key" ON "CatalogItem"("kind", "slug");

-- CreateIndex
CREATE UNIQUE INDEX "Genre_slug_key" ON "Genre"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Genre_name_key" ON "Genre"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Person_name_key" ON "Person"("name");

-- CreateIndex
CREATE INDEX "Credit_personId_idx" ON "Credit"("personId");

-- CreateIndex
CREATE UNIQUE INDEX "Credit_itemId_personId_job_key" ON "Credit"("itemId", "personId", "job");

-- CreateIndex
CREATE UNIQUE INDEX "Movie_imdbId_key" ON "Movie"("imdbId");

-- CreateIndex
CREATE UNIQUE INDEX "StreamingService_slug_key" ON "StreamingService"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "StreamingService_name_key" ON "StreamingService"("name");

-- CreateIndex
CREATE INDEX "Offer_serviceId_idx" ON "Offer"("serviceId");

-- CreateIndex
CREATE UNIQUE INDEX "Feature_sceneId_key" ON "Feature"("sceneId");

-- CreateIndex
CREATE UNIQUE INDEX "Feature_position_key" ON "Feature"("position");

-- AddForeignKey
ALTER TABLE "CatalogItem" ADD CONSTRAINT "CatalogItem_genreId_fkey" FOREIGN KEY ("genreId") REFERENCES "Genre"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CatalogItem" ADD CONSTRAINT "CatalogItem_coverId_fkey" FOREIGN KEY ("coverId") REFERENCES "Image"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Credit" ADD CONSTRAINT "Credit_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "CatalogItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Credit" ADD CONSTRAINT "Credit_personId_fkey" FOREIGN KEY ("personId") REFERENCES "Person"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Movie" ADD CONSTRAINT "Movie_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "CatalogItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Offer" ADD CONSTRAINT "Offer_movieId_fkey" FOREIGN KEY ("movieId") REFERENCES "Movie"("itemId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Offer" ADD CONSTRAINT "Offer_serviceId_fkey" FOREIGN KEY ("serviceId") REFERENCES "StreamingService"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Feature" ADD CONSTRAINT "Feature_movieId_fkey" FOREIGN KEY ("movieId") REFERENCES "Movie"("itemId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Feature" ADD CONSTRAINT "Feature_sceneId_fkey" FOREIGN KEY ("sceneId") REFERENCES "Image"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
