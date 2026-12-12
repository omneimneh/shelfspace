-- CreateEnum
CREATE TYPE "List" AS ENUM ('WATCHLIST', 'WATCHED');

-- CreateTable
CREATE TABLE "ListEntry" (
    "userId" UUID NOT NULL,
    "itemId" UUID NOT NULL,
    "list" "List" NOT NULL,
    "addedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ListEntry_pkey" PRIMARY KEY ("userId","itemId")
);

-- CreateIndex
CREATE INDEX "ListEntry_userId_list_addedAt_idx" ON "ListEntry"("userId", "list", "addedAt");

-- CreateIndex
CREATE INDEX "ListEntry_itemId_idx" ON "ListEntry"("itemId");

-- AddForeignKey
ALTER TABLE "ListEntry" ADD CONSTRAINT "ListEntry_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ListEntry" ADD CONSTRAINT "ListEntry_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "CatalogItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- As in lock_tables: only the API may read this table.
ALTER TABLE "ListEntry" ENABLE ROW LEVEL SECURITY;
