-- A separate migration: Postgres can't use an enum value in the transaction that added it.
-- AlterTable
ALTER TABLE "job" ALTER COLUMN "state" SET DEFAULT 'queued';
