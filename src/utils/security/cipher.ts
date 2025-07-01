// src/utils/security/Cipher.ts
export const PassEncrypt = (plainText: string): string => {
  return btoa(plainText); // encode
};

export const PassDecrypt = (encodedText: string): string => {
  return atob(encodedText); // decode
};

