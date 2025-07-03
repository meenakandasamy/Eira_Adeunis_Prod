import CryptoJS from 'crypto-js'
import { env } from '@/env'

const ENCRYPTION = {
  key: CryptoJS.enc.Utf8.parse(env.VITE_ENCRYPT_KEY),
  iv: CryptoJS.enc.Utf8.parse(env.VITE_ENCRYPT_IV),
  mode: CryptoJS.mode.CFB,
  padding: CryptoJS.pad.NoPadding,
}

/**
 * Encrypts a plaintext string using AES-256-CFB with NoPadding.
 * Returns the Base64 encoded ciphertext.
 */
export const PassEncrypt = (Password: string): string => {
  const encrypted = CryptoJS.AES.encrypt(
    CryptoJS.enc.Utf8.parse(Password),
    ENCRYPTION.key,
    {
      iv: ENCRYPTION.iv,
      mode: ENCRYPTION.mode,
      padding: ENCRYPTION.padding,
    },
  )

  return encrypted.ciphertext.toString(CryptoJS.enc.Base64)
}
