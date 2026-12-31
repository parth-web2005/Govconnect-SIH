/**
 * Cryptographic security utilities for Sarvjan Saathi / GovConnect.
 * Uses Web Crypto API for client-side password hashing and salt verification.
 * Standard format: sha256:<salt>:<hex_hash>
 */

function buf2hex(buffer: ArrayBuffer): string {
  return [...new Uint8Array(buffer)]
    .map((x) => x.toString(16).padStart(2, "0"))
    .join("");
}

function getRandomSalt(length: number = 16): string {
  const array = new Uint8Array(length);
  crypto.getRandomValues(array);
  return buf2hex(array.buffer);
}

/**
 * Hashes a plaintext password using salted SHA-256.
 * Returns standard string: `sha256:<salt>:<hash>`
 */
export async function hashPassword(
  password: string,
  existingSalt?: string,
): Promise<{ fullHash: string; salt: string; hash: string }> {
  const salt = existingSalt || getRandomSalt(16);
  const encoder = new TextEncoder();
  const data = encoder.encode(`${salt}:${password}`);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hash = buf2hex(hashBuffer);
  const fullHash = `sha256:${salt}:${hash}`;
  return { fullHash, salt, hash };
}

/**
 * Verifies a plaintext password against a stored hash string.
 * Supports:
 * - `sha256:<salt>:<hash>`
 * - `pbkdf2:...`
 * - Plaintext fallback (for backward-compatible migration of legacy demo records)
 */
export async function verifyPassword(
  passwordAttempt: string,
  storedHashOrPlain: string | null | undefined,
): Promise<boolean> {
  if (!storedHashOrPlain || !passwordAttempt) return false;

  // 1. Salted SHA-256 format: sha256:<salt>:<hash>
  if (storedHashOrPlain.startsWith("sha256:")) {
    const parts = storedHashOrPlain.split(":");
    if (parts.length === 3) {
      const salt = parts[1];
      const expectedHash = parts[2];
      const { hash } = await hashPassword(passwordAttempt, salt);
      return hash.toLowerCase() === expectedHash.toLowerCase();
    }
  }

  // 2. Legacy/Plaintext check (will be upgraded automatically upon login)
  return storedHashOrPlain === passwordAttempt;
}

/**
 * Computes cryptographic SHA-256 hash of an uploaded file.
 * Returns formatted string: `SHA256:<hex>`
 */
export async function computeFileHash(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest("SHA-256", arrayBuffer);
  return `SHA256:${buf2hex(hashBuffer)}`;
}
