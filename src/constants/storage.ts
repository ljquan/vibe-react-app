/**
 * localStorage keys
 * Centralized management of all local storage keys
 */

// ====================================
// Core App Data
// ====================================

/** App Settings Key */
export const APP_SETTINGS_KEY = 'vibe_app_settings';

/** Device ID Key */
export const DEVICE_ID_KEY = 'vibe_device_id';

/** Old data key (for migration if needed) */
export const OLD_LOCAL_DATA_KEY = 'vibe-local-data';

// ====================================
// Export all keys
// ====================================

/** All localStorage keys */
export const ALL_STORAGE_KEYS = [APP_SETTINGS_KEY, DEVICE_ID_KEY, OLD_LOCAL_DATA_KEY] as const;

/** Sensitive data keys (values may contain encrypted data) */
export const SENSITIVE_STORAGE_KEYS = [APP_SETTINGS_KEY, DEVICE_ID_KEY] as const;
