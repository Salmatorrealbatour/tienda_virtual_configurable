
import { randomBytes, createHash } from "node:crypto";

export function generateResetToken() {
  const token = randomBytes(32).toString("hex");

  return token;
}

export function hashResetToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function getResetTokenExpiration() {
  return new Date(Date.now() + 15 * 60 * 1000);
}
export function createPasswordResetData() {
  const token = generateResetToken();

  const hashedToken = hashResetToken(token);

  const expires = getResetTokenExpiration();

  return {
    token,
    hashedToken,
    expires,
  };
}