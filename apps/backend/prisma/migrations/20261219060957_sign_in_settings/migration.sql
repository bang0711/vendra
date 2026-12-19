-- CreateEnum
CREATE TYPE "SignUpMode" AS ENUM ('PUBLIC', 'RESTRICTED');

-- CreateTable
CREATE TABLE "sign_in_settings" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "google" BOOLEAN NOT NULL DEFAULT true,
    "emailCode" BOOLEAN NOT NULL DEFAULT true,
    "magicLink" BOOLEAN NOT NULL DEFAULT true,
    "signUpMode" "SignUpMode" NOT NULL DEFAULT 'PUBLIC',
    "allowlist" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sign_in_settings_pkey" PRIMARY KEY ("id")
);
