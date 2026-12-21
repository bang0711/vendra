-- Sign-ups are allowlist-only: drop the Public/Restricted switch.
ALTER TABLE "sign_in_settings" DROP COLUMN "signUpMode";

-- DropEnum
DROP TYPE "SignUpMode";
