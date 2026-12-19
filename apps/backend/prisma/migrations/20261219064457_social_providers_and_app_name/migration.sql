-- App name shown on the sign-in page and in sign-in emails.
ALTER TABLE "sign_in_settings" ADD COLUMN "appName" TEXT NOT NULL DEFAULT 'Vendra';

-- CreateTable
CREATE TABLE "social_provider" (
    "id" TEXT NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT false,
    "clientId" TEXT,
    "clientSecret" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "social_provider_pkey" PRIMARY KEY ("id")
);

-- Keep Google's switch: it moves from sign_in_settings to its own provider row.
INSERT INTO "social_provider" ("id", "enabled", "updatedAt")
SELECT 'google', "google", CURRENT_TIMESTAMP FROM "sign_in_settings";

ALTER TABLE "sign_in_settings" DROP COLUMN "google";
