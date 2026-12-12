-- CreateTable
CREATE TABLE "EmailCount" (
    "key" TEXT NOT NULL,
    "count" INTEGER NOT NULL,
    "endsAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "EmailCount_pkey" PRIMARY KEY ("key")
);

-- CreateIndex
CREATE INDEX "EmailCount_endsAt_idx" ON "EmailCount"("endsAt");

-- As in lock_tables: only the API may read this table.
ALTER TABLE "EmailCount" ENABLE ROW LEVEL SECURITY;
