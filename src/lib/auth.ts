import crypto from "node:crypto";

export function hashPassword(plain: string): string {
  return crypto.createHash("sha256").update(`bc-pilgrimage:${plain}`).digest("hex");
}

export function verifyAdminPasscode(passcode: string | null | undefined): boolean {
  const expected = process.env.ADMIN_PASSCODE || "661950";
  return Boolean(passcode && passcode === expected);
}
