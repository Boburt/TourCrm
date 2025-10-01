import { useTranslations } from 'next-intl';
import type { NamespaceKeys, NestedKeyOf } from 'next-intl';

// Translation namespace type mapping
export type TranslationNamespace =
  | 'common'
  | 'auth'
  | 'navigation'
  | 'dashboard'
  | 'clients'
  | 'bookings'
  | 'tours'
  | 'packages'
  | 'hotels'
  | 'guides'
  | 'representatives'
  | 'finance'
  | 'campaigns'
  | 'employees'
  | 'loyalty'
  | 'flights'
  | 'opportunities'
  | 'leads'
  | 'payrolls'
  | 'charts'
  | 'toursComponents';

// Type-safe translation hook with autocomplete
export function useTypedTranslations<T extends TranslationNamespace>(namespace: T) {
  const t = useTranslations(namespace);
  return t;
}

// Safe translator with fallback support
export function createSafeTranslator<T extends TranslationNamespace>(
  namespace: T,
  options?: {
    fallback?: TranslationNamespace;
    showKeys?: boolean;
    warnMissing?: boolean;
  }
) {
  const t = useTranslations(namespace);
  const fallbackT = options?.fallback ? useTranslations(options.fallback) : null;

  return function safeTranslate(key: string, values?: Record<string, any>): string {
    try {
      // @ts-ignore - type mismatch with next-intl generics
      return t(key as any, values);
    } catch (error) {
      if (options?.warnMissing && process.env.NODE_ENV === 'development') {
        console.warn(`Missing translation: ${namespace}.${key}`);
      }

      // Try fallback namespace
      if (fallbackT) {
        try {
          // @ts-ignore - type mismatch with next-intl generics
          return fallbackT(key as any, values);
        } catch (fallbackError) {
          // Fallback failed too
        }
      }

      // Show key in development, return readable text in production
      if (options?.showKeys && process.env.NODE_ENV === 'development') {
        return `[${namespace}.${key}]`;
      }

      return key.split('.').pop() || key;
    }
  };
}

// Nested translation key accessor
export function getNestedTranslation(
  t: ReturnType<typeof useTranslations>,
  keyPath: string,
  values?: Record<string, any>
): string {
  const keys = keyPath.split('.');
  let current: any = t;

  for (const key of keys) {
    if (typeof current === 'function') {
      try {
        return current(keyPath, values);
      } catch {
        return keyPath;
      }
    }
    current = current?.[key];
  }

  return typeof current === 'string' ? current : keyPath;
}

// Format translation with dynamic values
export function formatTranslationWithValues(
  t: ReturnType<typeof useTranslations>,
  key: string,
  values: Record<string, any>
): string {
  try {
    return t(key as any, values);
  } catch (error) {
    console.warn(`Failed to format translation: ${key}`, error);
    return key;
  }
}

// Translation validation utility (development only)
export function validateTranslationKeys(
  namespace: TranslationNamespace,
  requiredKeys: string[]
): { missing: string[]; extra: string[] } {
  if (process.env.NODE_ENV !== 'development') {
    return { missing: [], extra: [] };
  }

  const t = useTranslations(namespace);
  const missing: string[] = [];
  const extra: string[] = [];

  // Check for missing keys
  requiredKeys.forEach(key => {
    try {
      t(key as any);
    } catch {
      missing.push(key);
    }
  });

  return { missing, extra };
}

// Pluralization helper
export function pluralize(
  t: ReturnType<typeof useTranslations>,
  baseKey: string,
  count: number,
  values?: Record<string, any>
): string {
  const pluralKey = count === 1 ? `${baseKey}.singular` : `${baseKey}.plural`;

  try {
    return t(pluralKey as any, { count, ...values });
  } catch {
    // Fallback to base key with count
    try {
      return t(baseKey as any, { count, ...values });
    } catch {
      return `${count} ${baseKey}`;
    }
  }
}

// Date/time formatting with translations
export function formatTranslatedDate(
  date: Date,
  locale: string,
  options?: Intl.DateTimeFormatOptions
): string {
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    ...options,
  }).format(date);
}

export function formatTranslatedTime(
  date: Date,
  locale: string,
  options?: Intl.DateTimeFormatOptions
): string {
  return new Intl.DateTimeFormat(locale, {
    hour: '2-digit',
    minute: '2-digit',
    ...options,
  }).format(date);
}

// Currency formatting with translations
export function formatTranslatedCurrency(
  amount: number,
  currency: string,
  locale: string
): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(amount);
}

// Number formatting with translations
export function formatTranslatedNumber(
  number: number,
  locale: string,
  options?: Intl.NumberFormatOptions
): string {
  return new Intl.NumberFormat(locale, options).format(number);
}

// Translation context provider utilities
export interface TranslationContextValue {
  namespace: TranslationNamespace;
  locale: string;
  t: ReturnType<typeof useTranslations>;
  formatCurrency: (amount: number, currency?: string) => string;
  formatDate: (date: Date, options?: Intl.DateTimeFormatOptions) => string;
  formatTime: (date: Date, options?: Intl.DateTimeFormatOptions) => string;
  formatNumber: (number: number, options?: Intl.NumberFormatOptions) => string;
}

// Typed translation keys generator (for development)
export function generateTranslationTypes(
  translations: Record<string, any>,
  prefix = ''
): string[] {
  const keys: string[] = [];

  Object.keys(translations).forEach(key => {
    const fullKey = prefix ? `${prefix}.${key}` : key;

    if (typeof translations[key] === 'object' && translations[key] !== null) {
      keys.push(...generateTranslationTypes(translations[key], fullKey));
    } else {
      keys.push(fullKey);
    }
  });

  return keys;
}

// Translation caching utility
const translationCache = new Map<string, string>();

export function getCachedTranslation(
  key: string,
  getValue: () => string
): string {
  if (translationCache.has(key)) {
    return translationCache.get(key)!;
  }

  const value = getValue();
  translationCache.set(key, value);
  return value;
}

export function clearTranslationCache(): void {
  translationCache.clear();
}

// Error boundary for translations
export function withTranslationErrorBoundary<T extends any[]>(
  translationFn: (...args: T) => string,
  fallback: string = ''
) {
  return (...args: T): string => {
    try {
      return translationFn(...args);
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Translation error:', error);
      }
      return fallback || args[0]?.toString() || '';
    }
  };
}

// Common translation helpers
export const commonTranslations = {
  getStatusText: (t: ReturnType<typeof useTranslations>, status: string) => {
    const statusMap: Record<string, string> = {
      active: t('common.active'),
      inactive: t('common.inactive'),
      pending: t('common.pending'),
      confirmed: t('common.confirmed'),
      cancelled: t('common.cancelled'),
      completed: t('common.completed'),
    };
    return statusMap[status] || status;
  },

  getActionText: (t: ReturnType<typeof useTranslations>, action: string) => {
    const actionMap: Record<string, string> = {
      create: t('common.create'),
      edit: t('common.edit'),
      delete: t('common.delete'),
      save: t('common.save'),
      cancel: t('common.cancel'),
      view: t('common.view'),
    };
    return actionMap[action] || action;
  },

  getErrorMessage: (t: ReturnType<typeof useTranslations>, error: string) => {
    try {
      return t(`errors.${error}` as any);
    } catch {
      return t('common.error');
    }
  },

  getSuccessMessage: (t: ReturnType<typeof useTranslations>, action: string) => {
    try {
      return t(`success.${action}` as any);
    } catch {
      return t('common.success');
    }
  },
};

// Form validation translation helpers
export const formTranslations = {
  required: (t: ReturnType<typeof useTranslations>, field?: string) => {
    return field ? t('validation.fieldRequired', { field }) : t('common.required');
  },

  minLength: (t: ReturnType<typeof useTranslations>, min: number, field?: string) => {
    // @ts-ignore - type mismatch with next-intl generics
    return t('validation.minLength', { min, field });
  },

  maxLength: (t: ReturnType<typeof useTranslations>, max: number, field?: string) => {
    // @ts-ignore - type mismatch with next-intl generics
    return t('validation.maxLength', { max, field });
  },

  email: (t: ReturnType<typeof useTranslations>) => {
    return t('validation.invalidEmail');
  },

  password: (t: ReturnType<typeof useTranslations>) => {
    return t('auth.passwordRequirements');
  },
};

// Export all utilities
export * from './config';