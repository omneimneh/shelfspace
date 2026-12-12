-- CreateTable
CREATE TABLE "CustomList" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CustomList_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CustomListEntry" (
    "listId" UUID NOT NULL,
    "itemId" UUID NOT NULL,
    "addedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CustomListEntry_pkey" PRIMARY KEY ("listId","itemId")
);

-- CreateIndex
CREATE UNIQUE INDEX "CustomList_userId_name_key" ON "CustomList"("userId", "name");

-- CreateIndex
CREATE INDEX "CustomListEntry_listId_addedAt_idx" ON "CustomListEntry"("listId", "addedAt");

-- CreateIndex
CREATE INDEX "CustomListEntry_itemId_idx" ON "CustomListEntry"("itemId");

-- AddForeignKey
ALTER TABLE "CustomList" ADD CONSTRAINT "CustomList_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CustomListEntry" ADD CONSTRAINT "CustomListEntry_listId_fkey" FOREIGN KEY ("listId") REFERENCES "CustomList"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CustomListEntry" ADD CONSTRAINT "CustomListEntry_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "CatalogItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- As in lock_tables: only the API may read these tables.
ALTER TABLE "CustomList" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "CustomListEntry" ENABLE ROW LEVEL SECURITY;
