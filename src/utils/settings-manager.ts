/**
 * Global Settings Manager
 * Unified management of application configuration settings
 * Supports encrypted storage for sensitive information
 */

import { CryptoUtils } from './crypto-utils';
import { APP_SETTINGS_KEY } from '../constants/storage';
import { getSafeErrorMessage } from './error-utils';

// ====================================
// Type Definitions
// ====================================

export interface GeminiSettings {
  apiKey: string;
  baseUrl: string;
  modelName?: string;
}

export interface AppSettings {
  gemini: GeminiSettings;
  // Add other settings here
}

// Default Settings
const DEFAULT_SETTINGS: AppSettings = {
  gemini: {
    apiKey: '',
    baseUrl: 'https://api.tu-zi.com/v1',
    modelName: 'gemini-pro',
  },
};

// Settings Listener Type
type SettingsListener<T = unknown> = (newValue: T, oldValue: T) => void;
type AnySettingsListener = SettingsListener<unknown>;

// Sensitive fields that require encryption
const SENSITIVE_FIELDS = new Set(['gemini.apiKey']);

// ====================================
// Settings Manager Class
// ====================================

/**
 * Singleton Settings Manager
 */
class SettingsManager {
  private static instance: SettingsManager;
  private settings: AppSettings;
  private listeners: Map<string, Set<AnySettingsListener>> = new Map();
  private cryptoAvailable = false;
  private initializationPromise: Promise<void> | null = null;

  private constructor() {
    this.settings = this.loadSettings();
    this.initializationPromise = this.initializeAsync();
  }

  /**
   * Async initialization
   */
  private async initializeAsync(): Promise<void> {
    try {
      await this.initializeCrypto();
      // Decrypt sensitive data after crypto is ready
      await this.decryptSensitiveDataForLoading(this.settings);
      this.initializeFromUrl();
      // console.log('SettingsManager initialization completed');
    } catch (error) {
      console.error('SettingsManager initialization failed:', error);
    }
  }

  /**
   * Wait for initialization to complete
   */
  public async waitForInitialization(): Promise<void> {
    if (this.initializationPromise) {
      await this.initializationPromise;
    }
  }

  /**
   * Initialize crypto functionality
   */
  private async initializeCrypto(): Promise<void> {
    try {
      this.cryptoAvailable = await CryptoUtils.testCrypto();
      if (!this.cryptoAvailable) {
        console.warn(
          'Crypto functionality is not available, sensitive data will be stored as plain text'
        );
      }
    } catch (error) {
      console.error('Failed to initialize crypto:', error);
      this.cryptoAvailable = false;
    }
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): SettingsManager {
    if (!SettingsManager.instance) {
      SettingsManager.instance = new SettingsManager();
    }
    return SettingsManager.instance;
  }

  /**
   * Check if field is sensitive
   */
  private isSensitiveField(path: string): boolean {
    return SENSITIVE_FIELDS.has(path);
  }

  /**
   * Encrypt sensitive data
   */
  private async encryptSensitiveData(path: string, value: string): Promise<string> {
    if (!this.isSensitiveField(path) || !this.cryptoAvailable) {
      return value;
    }

    try {
      return await CryptoUtils.encrypt(value);
    } catch (error) {
      console.warn(`Failed to encrypt sensitive data for ${path}:`, error);
      return value; // Return original value on failure
    }
  }

  /**
   * Decrypt sensitive data
   */
  private async decryptSensitiveData(path: string, value: string): Promise<string> {
    if (!this.isSensitiveField(path) || !this.cryptoAvailable) {
      return value;
    }

    try {
      if (CryptoUtils.isEncrypted(value)) {
        return await CryptoUtils.decrypt(value);
      }
      return value;
    } catch (error) {
      console.warn(`Failed to decrypt sensitive data for ${path}:`, error);
      return value;
    }
  }

  /**
   * Load settings from localStorage
   */
  private loadSettings(): AppSettings {
    if (typeof window === 'undefined') {
      return { ...DEFAULT_SETTINGS };
    }

    let settings = { ...DEFAULT_SETTINGS };

    try {
      const storedSettings = localStorage.getItem(APP_SETTINGS_KEY);
      if (storedSettings) {
        const parsedSettings = JSON.parse(storedSettings);
        settings = this.deepMerge(
          settings as unknown as Record<string, unknown>,
          parsedSettings
        ) as unknown as AppSettings;
      }
    } catch (error) {
      console.warn('Failed to load settings from localStorage:', error);
    }

    return settings;
  }

  /**
   * Decrypt sensitive data for loaded settings
   */
  private async decryptSensitiveDataForLoading(settings: AppSettings): Promise<void> {
    for (const fieldPath of SENSITIVE_FIELDS) {
      const value = this.getSetting.call({ settings }, fieldPath);
      if (value && typeof value === 'string') {
        try {
          const decryptedValue = await this.decryptSensitiveData(fieldPath, value);
          if (decryptedValue !== value) {
            this.setNestedValue(
              settings as unknown as Record<string, unknown>,
              fieldPath,
              decryptedValue
            );
          }
        } catch (error) {
          console.warn(`Failed to decrypt field ${fieldPath} during loading:`, error);
        }
      }
    }
  }

  /**
   * Set nested object value
   */
  private setNestedValue(obj: Record<string, unknown>, path: string, value: unknown): void {
    const keys = path.split('.');
    const lastKey = keys.pop()!;
    let current = obj;

    for (const key of keys) {
      if (!current[key] || typeof current[key] !== 'object') {
        current[key] = {};
      }
      current = current[key] as Record<string, unknown>;
    }

    current[lastKey] = value;
  }

  /**
   * Initialize settings from URL parameters
   */
  private initializeFromUrl(): void {
    if (typeof window === 'undefined') return;

    try {
      const urlParams = new URLSearchParams(window.location.search);

      const settingsParam = urlParams.get('settings');
      if (settingsParam) {
        const decoded = decodeURIComponent(settingsParam);
        const urlSettings = JSON.parse(decoded);

        if (urlSettings.key) {
          this.updateSetting('gemini.apiKey', urlSettings.key);
        }
        if (urlSettings.url) {
          this.updateSetting('gemini.baseUrl', urlSettings.url);
        }
      }

      const apiKey = urlParams.get('apiKey');
      if (apiKey) {
        this.updateSetting('gemini.apiKey', apiKey);
      }

      if (settingsParam || apiKey) {
        const url = new URL(window.location.href);
        url.searchParams.delete('settings');
        url.searchParams.delete('apiKey');
        window.history.replaceState({}, document.title, url.toString());
      }
    } catch (error) {
      console.warn('Failed to initialize settings from URL:', error);
    }
  }

  /**
   * Save settings to localStorage
   */
  private async saveToStorage(): Promise<void> {
    if (typeof window === 'undefined') return;

    try {
      const settingsToSave = JSON.parse(JSON.stringify(this.settings));

      await this.encryptSensitiveDataForStorage(settingsToSave);

      const settingsJson = JSON.stringify(settingsToSave);
      localStorage.setItem(APP_SETTINGS_KEY, settingsJson);
    } catch (error) {
      console.warn('Failed to save settings to localStorage:', error);
    }
  }

  /**
   * Encrypt sensitive data for storage
   */
  private async encryptSensitiveDataForStorage(settings: AppSettings): Promise<void> {
    for (const fieldPath of SENSITIVE_FIELDS) {
      const value = this.getSetting.call({ settings }, fieldPath);
      if (value && typeof value === 'string') {
        try {
          const encryptedValue = await this.encryptSensitiveData(fieldPath, value);
          if (encryptedValue !== value) {
            this.setNestedValue(
              settings as unknown as Record<string, unknown>,
              fieldPath,
              encryptedValue
            );
          }
        } catch (error) {
          console.warn(`Failed to encrypt field ${fieldPath} for storage:`, error);
        }
      }
    }
  }

  /**
   * Get full settings object
   */
  public getSettings(): AppSettings {
    return JSON.parse(JSON.stringify(this.settings));
  }

  /**
   * Get specific setting value (supports dot notation)
   */
  public getSetting<T = unknown>(path: string): T {
    const keys = path.split('.');
    let value: unknown = this.settings;

    for (const key of keys) {
      if (value && typeof value === 'object' && key in (value as Record<string, unknown>)) {
        value = (value as Record<string, unknown>)[key];
      } else {
        return undefined as T;
      }
    }

    return value as T;
  }

  /**
   * Update specific setting value
   */
  public async updateSetting<T = unknown>(path: string, newValue: T): Promise<void> {
    const keys = path.split('.');
    const lastKey = keys.pop()!;

    const oldValue = this.getSetting<T>(path);

    let target: Record<string, unknown> = this.settings as unknown as Record<string, unknown>;
    for (const key of keys) {
      if (!target[key] || typeof target[key] !== 'object') {
        target[key] = {};
      }
      target = target[key] as Record<string, unknown>;
    }

    target[lastKey] = newValue;

    await this.saveToStorage();

    this.notifyListeners(path, newValue, oldValue);
  }

  /**
   * Batch update settings
   */
  public async updateSettings(updates: Partial<AppSettings>): Promise<void> {
    const oldSettings = { ...this.settings };

    this.settings = this.deepMerge(
      this.settings as unknown as Record<string, unknown>,
      updates as unknown as Record<string, unknown>
    ) as unknown as AppSettings;

    await this.saveToStorage();

    this.notifySettingsChange(
      oldSettings as unknown as Record<string, unknown>,
      this.settings as unknown as Record<string, unknown>,
      ''
    );
  }

  /**
   * Deep merge objects
   */
  private deepMerge(
    target: Record<string, unknown>,
    source: Record<string, unknown>
  ): Record<string, unknown> {
    const result = { ...target };

    for (const key in source) {
      if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
        result[key] = this.deepMerge(
          (target[key] || {}) as Record<string, unknown>,
          source[key] as Record<string, unknown>
        );
      } else {
        result[key] = source[key];
      }
    }

    return result;
  }

  /**
   * Notify settings change recursively
   */
  private notifySettingsChange(
    oldObj: Record<string, unknown>,
    newObj: Record<string, unknown>,
    path: string
  ): void {
    for (const key in newObj) {
      const currentPath = path ? `${path}.${key}` : key;
      const oldValue = oldObj?.[key];
      const newValue = newObj[key];

      if (oldValue !== newValue) {
        if (typeof newValue === 'object' && !Array.isArray(newValue) && newValue !== null) {
          this.notifySettingsChange(
            (oldValue || {}) as Record<string, unknown>,
            newValue as Record<string, unknown>,
            currentPath
          );
        } else {
          this.notifyListeners(currentPath, newValue, oldValue);
        }
      }
    }
  }

  /**
   * Notify listeners
   */
  private notifyListeners(path: string, newValue: unknown, oldValue: unknown): void {
    const listeners = this.listeners.get(path);
    if (listeners) {
      listeners.forEach((listener) => {
        try {
          listener(newValue, oldValue);
        } catch (error) {
          console.error(`Error in settings listener for ${path}:`, getSafeErrorMessage(error));
        }
      });
    }

    // Dispatch global event for Gemini settings
    if (path.startsWith('gemini') && typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('gemini-settings-changed', {
          detail: { path, newValue, oldValue },
        })
      );
    }
  }

  /**
   * Add listener
   */
  public addListener<T = unknown>(path: string, listener: SettingsListener<T>): void {
    if (!this.listeners.has(path)) {
      this.listeners.set(path, new Set());
    }
    this.listeners.get(path)!.add(listener as AnySettingsListener);
  }

  /**
   * Remove listener
   */
  public removeListener<T = unknown>(path: string, listener: SettingsListener<T>): void {
    const listeners = this.listeners.get(path);
    if (listeners) {
      listeners.delete(listener as AnySettingsListener);
      if (listeners.size === 0) {
        this.listeners.delete(path);
      }
    }
  }

  /**
   * Reset settings to default
   */
  public async resetSettings(): Promise<void> {
    const oldSettings = { ...this.settings };
    this.settings = { ...DEFAULT_SETTINGS };
    await this.saveToStorage();
    this.notifySettingsChange(
      oldSettings as unknown as Record<string, unknown>,
      this.settings as unknown as Record<string, unknown>,
      ''
    );
  }

  /**
   * Reset specific setting
   */
  public async resetSetting(path: string): Promise<void> {
    const defaultValue = this.getSetting.call({ settings: DEFAULT_SETTINGS }, path);
    if (defaultValue !== undefined) {
      await this.updateSetting(path, defaultValue);
    }
  }
}

// ====================================
// Exports
// ====================================

/**
 * Global Settings Manager Instance
 */
export const settingsManager = SettingsManager.getInstance();

/**
 * Gemini Settings Accessor
 */
export const geminiSettings = {
  get: () => settingsManager.getSetting<GeminiSettings>('gemini'),
  update: async (settings: Partial<GeminiSettings>) => {
    const currentGeminiSettings = settingsManager.getSetting<GeminiSettings>('gemini');
    const updatedSettings: GeminiSettings = { ...currentGeminiSettings, ...settings };
    await settingsManager.updateSettings({ gemini: updatedSettings });
  },
  addListener: (listener: SettingsListener<GeminiSettings>) => {
    settingsManager.addListener('gemini', listener);
  },
  removeListener: (listener: SettingsListener<GeminiSettings>) => {
    settingsManager.removeListener('gemini', listener);
  },
};
