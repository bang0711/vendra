-- Accounts the owner adds with a password (Admin > Users) must change it at first sign-in.
ALTER TABLE "user" ADD COLUMN "mustChangePassword" BOOLEAN NOT NULL DEFAULT false;
