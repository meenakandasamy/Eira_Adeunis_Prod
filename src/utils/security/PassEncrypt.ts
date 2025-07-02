// src/utils/security/PassEncrypt.ts
import CryptoJS from 'crypto-js';

const key = CryptoJS.enc.Utf8.parse(import.meta.env.VITE_ENCRYPT_KEY);
const iv = CryptoJS.enc.Utf8.parse(import.meta.env.VITE_ENCRYPT_IV);

/**
 * Encrypts a plaintext string using AES-256-CFB with NoPadding.
 * Returns the Base64 encoded ciphertext.
 */
export const PassEncrypt = (Password: string): string => {
  const encrypted = CryptoJS.AES.encrypt(
    CryptoJS.enc.Utf8.parse(Password), // Don't pad manually
    key,
    {
      iv,
      mode: CryptoJS.mode.CFB,
      padding: CryptoJS.pad.NoPadding,
    }
  );

  return encrypted.ciphertext.toString(CryptoJS.enc.Base64);
};
