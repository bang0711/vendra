-- AlterTable
ALTER TABLE "sign_in_settings" ADD COLUMN     "ownerId" TEXT,
ALTER COLUMN "signUpMode" SET DEFAULT 'RESTRICTED';
-- CreateIndex
CREATE UNIQUE INDEX "sign_in_settings_ownerId_key" ON "sign_in_settings"("ownerId");
-- AddForeignKey
ALTER TABLE "sign_in_settings" ADD CONSTRAINT "sign_in_settings_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Existing installs: the earliest account becomes the owner, and sign-up closes to others.
INSERT INTO "sign_in_settings" ("id", "updatedAt") VALUES (1, NOW()) ON CONFLICT ("id") DO NOTHING;
UPDATE "sign_in_settings"
SET "ownerId" = (SELECT "id" FROM "user" ORDER BY "createdAt" LIMIT 1),
    "signUpMode" = 'RESTRICTED'
WHERE "id" = 1;
