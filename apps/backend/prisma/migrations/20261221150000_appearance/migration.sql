-- CreateTable
CREATE TABLE "appearance" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "accent" TEXT,
    "logo" BYTEA,
    "logoType" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "appearance_pkey" PRIMARY KEY ("id")
);
