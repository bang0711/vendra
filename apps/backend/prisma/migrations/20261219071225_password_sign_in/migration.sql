-- Email + password sign-in, on by default so a fresh install has a way in.
ALTER TABLE "sign_in_settings" ADD COLUMN "password" BOOLEAN NOT NULL DEFAULT true;
