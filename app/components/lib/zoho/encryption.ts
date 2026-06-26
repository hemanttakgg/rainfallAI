import crypto from "node:crypto";

import type { IEncryptedToken } from "@/app/models/ZohoConnection";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12;
const KEY_LENGTH = 32;

function getEncryptionKey() {
  const rawKey = process.env.INTEGRATION_TOKEN_ENCRYPTION_KEY || process.env.ZOHO_TOKEN_ENCRYPTION_KEY;

  if (!rawKey) {
    throw new Error("INTEGRATION_TOKEN_ENCRYPTION_KEY or ZOHO_TOKEN_ENCRYPTION_KEY is not configured");
  }

  const base64Key = Buffer.from(rawKey, "base64");
  if (base64Key.length === KEY_LENGTH) return base64Key;

  const utf8Key = Buffer.from(rawKey, "utf8");
  if (utf8Key.length === KEY_LENGTH) return utf8Key;

  throw new Error("Integration token encryption key must be 32 bytes or a base64-encoded 32-byte key");
}

export function encryptIntegrationToken(token: string): IEncryptedToken {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, getEncryptionKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(token, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();

  return {
    version: 1,
    iv: iv.toString("base64"),
    tag: tag.toString("base64"),
    ciphertext: ciphertext.toString("base64"),
  };
}

export function decryptIntegrationToken(payload: IEncryptedToken): string {
  if (payload.version !== 1) {
    throw new Error("Unsupported integration token encryption version");
  }

  const decipher = crypto.createDecipheriv(
    ALGORITHM,
    getEncryptionKey(),
    Buffer.from(payload.iv, "base64")
  );

  decipher.setAuthTag(Buffer.from(payload.tag, "base64"));
  const plaintext = Buffer.concat([
    decipher.update(Buffer.from(payload.ciphertext, "base64")),
    decipher.final(),
  ]);

  return plaintext.toString("utf8");
}

export const encryptZohoToken = encryptIntegrationToken;
export const decryptZohoToken = decryptIntegrationToken;
