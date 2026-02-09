/**
 * Encryption Utilities
 * Uses Web Crypto API for secure data encryption/decryption
 */

import { DEVICE_ID_KEY } from '../constants/storage';

// Encryption Config
const ALGORITHM = 'AES-GCM';
const KEY_LENGTH = 256;
const IV_LENGTH = 12; // 96 bits for AES-GCM

/**
 * Check if Web Crypto API is available
 * crypto.subtle might be undefined in non-HTTPS environments
 */
const isCryptoAvailable = (): boolean => {
  return (
    typeof crypto !== 'undefined' &&
    crypto.subtle !== undefined &&
    typeof crypto.subtle.importKey === 'function'
  );
};

/**
 * Encrypted Data Interface
 */
interface EncryptedData {
  data: string; // Base64 encoded encrypted data
  iv: string; // Base64 encoded IV
  salt: string; // Base64 encoded salt
}

/**
 * Crypto Utils Class
 */
export class CryptoUtils {
  /**
   * Derive key material
   */
  private static async deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
    const encoder = new TextEncoder();
    const passwordBuffer = encoder.encode(password);

    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      passwordBuffer,
      { name: 'PBKDF2' },
      false,
      ['deriveKey']
    );

    return crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: salt as BufferSource,
        iterations: 100000,
        hash: 'SHA-256',
      },
      keyMaterial,
      { name: ALGORITHM, length: KEY_LENGTH },
      false,
      ['encrypt', 'decrypt']
    );
  }

  /**
   * Get or generate device ID
   */
  private static getDeviceId(): string {
    let deviceId = localStorage.getItem(DEVICE_ID_KEY);
    if (!deviceId) {
      const timestamp = Date.now().toString();
      const random = Math.random().toString(36).substring(2);
      deviceId = `${timestamp}-${random}`;
      localStorage.setItem(DEVICE_ID_KEY, deviceId);
    }
    return deviceId;
  }

  /**
   * Generate password seed
   */
  private static generatePasswordSeed(): string {
    const deviceId = this.getDeviceId();
    const stableInfo = [deviceId, navigator.language || 'en-US', 'vibe-crypto-key'].join('-');

    return `vibe-v1-${stableInfo}`;
  }

  /**
   * Encrypt data
   */
  public static async encrypt(plaintext: string): Promise<string> {
    if (!isCryptoAvailable()) {
      console.warn('Web Crypto API not available, using fallback encoding');
      return this.fallbackEncode(plaintext);
    }

    try {
      const encoder = new TextEncoder();
      const data = encoder.encode(plaintext);

      const salt = crypto.getRandomValues(new Uint8Array(16));
      const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH));

      const password = this.generatePasswordSeed();
      const key = await this.deriveKey(password, salt);

      const encrypted = await crypto.subtle.encrypt({ name: ALGORITHM, iv }, key, data);

      const result: EncryptedData = {
        data: this.arrayBufferToBase64(encrypted),
        iv: this.arrayBufferToBase64(iv.buffer),
        salt: this.arrayBufferToBase64(salt.buffer),
      };

      return JSON.stringify(result);
    } catch (error) {
      console.error('Encryption failed:', error);
      console.warn('Falling back to simple encoding');
      return this.fallbackEncode(plaintext);
    }
  }

  /**
   * Decrypt data
   */
  public static async decrypt(encryptedData: string): Promise<string> {
    if (this.isFallbackEncoded(encryptedData)) {
      return this.fallbackDecode(encryptedData);
    }

    if (!isCryptoAvailable()) {
      console.warn('Web Crypto API not available for decryption');
      throw new Error('Cannot decrypt: Web Crypto API not available');
    }

    try {
      const parsed: EncryptedData = JSON.parse(encryptedData);

      const data = this.base64ToArrayBuffer(parsed.data);
      const iv = this.base64ToArrayBuffer(parsed.iv);
      const salt = this.base64ToArrayBuffer(parsed.salt);

      const password = this.generatePasswordSeed();
      const key = await this.deriveKey(password, new Uint8Array(salt));

      const decrypted = await crypto.subtle.decrypt(
        { name: ALGORITHM, iv: iv as BufferSource },
        key,
        data
      );

      const decoder = new TextDecoder();
      return decoder.decode(decrypted);
    } catch (error) {
      console.error('Decryption failed:', error);
      throw new Error('Failed to decrypt data');
    }
  }

  /**
   * Check if data is encrypted
   */
  public static isEncrypted(data: string): boolean {
    try {
      const parsed = JSON.parse(data);
      return (
        parsed &&
        typeof parsed.data === 'string' &&
        typeof parsed.iv === 'string' &&
        typeof parsed.salt === 'string'
      );
    } catch {
      return false;
    }
  }

  /**
   * ArrayBuffer to Base64
   */
  private static arrayBufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]!);
    }
    return globalThis.btoa(binary);
  }

  /**
   * Base64 to ArrayBuffer
   */
  private static base64ToArrayBuffer(base64: string): ArrayBuffer {
    const binary = globalThis.atob(base64);
    const buffer = new ArrayBuffer(binary.length);
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return buffer;
  }

  /**
   * Test if crypto is working
   */
  public static async testCrypto(): Promise<boolean> {
    try {
      const testData = 'test-encryption-data';
      const encrypted = await this.encrypt(testData);
      const decrypted = await this.decrypt(encrypted);
      return testData === decrypted;
    } catch {
      return false;
    }
  }

  /**
   * Check if crypto is supported
   */
  public static isCryptoSupported(): boolean {
    return isCryptoAvailable();
  }

  // ========== Fallback Encoding (Not Secure) ==========

  private static readonly FALLBACK_PREFIX = 'VIBE_FB:';

  private static fallbackEncode(plaintext: string): string {
    const encoded = globalThis.btoa(encodeURIComponent(plaintext));
    return this.FALLBACK_PREFIX + encoded;
  }

  private static fallbackDecode(encoded: string): string {
    const data = encoded.slice(this.FALLBACK_PREFIX.length);
    return decodeURIComponent(globalThis.atob(data));
  }

  private static isFallbackEncoded(data: string): boolean {
    return data.startsWith(this.FALLBACK_PREFIX);
  }
}
