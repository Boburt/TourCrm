// Development tools for translation management
// Only available in development mode

import type { TranslationNamespace } from './utils';

// Translation key extractor for finding missing translations
export class TranslationKeyExtractor {
  private foundKeys: Set<string> = new Set();
  private usedKeys: Set<string> = new Set();
  private namespaceKeys: Map<string, Set<string>> = new Map();

  // Extract translation keys from component source code
  public extractFromSource(sourceCode: string, filePath: string): string[] {
    const extractedKeys: string[] = [];

    // Patterns to match translation usage
    const patterns = [
      // useTypedTranslations usage: t('key')
      /t\(['"`]([^'"`]+)['"`]\)/g,
      // Direct translation usage: commonT('key')
      /\w+T\(['"`]([^'"`]+)['"`]\)/g,
      // useTranslations usage: t('key')
      /useTranslations\(['"`]([^'"`]+)['"`]\)/g,
    ];

    patterns.forEach(pattern => {
      let match;
      while ((match = pattern.exec(sourceCode)) !== null) {
        const key = match[1];
        if (key && !this.foundKeys.has(key)) {
          extractedKeys.push(key);
          this.foundKeys.add(key);
        }
      }
    });

    if (process.env.NODE_ENV === 'development') {
      console.log(`Extracted ${extractedKeys.length} translation keys from ${filePath}`);
    }

    return extractedKeys;
  }

  // Track translation key usage
  public trackKeyUsage(namespace: TranslationNamespace, key: string): void {
    const fullKey = `${namespace}.${key}`;
    this.usedKeys.add(fullKey);

    if (!this.namespaceKeys.has(namespace)) {
      this.namespaceKeys.set(namespace, new Set());
    }
    this.namespaceKeys.get(namespace)!.add(key);
  }

  // Get usage statistics
  public getUsageStats() {
    return {
      totalKeys: this.foundKeys.size,
      usedKeys: this.usedKeys.size,
      unusedKeys: this.foundKeys.size - this.usedKeys.size,
      namespaceStats: Array.from(this.namespaceKeys.entries()).map(([namespace, keys]) => ({
        namespace,
        keyCount: keys.size,
        keys: Array.from(keys),
      })),
    };
  }

  // Generate missing translation keys report
  public generateMissingKeysReport(
    requiredKeys: Record<TranslationNamespace, string[]>
  ): Record<TranslationNamespace, string[]> {
    const missing: Record<string, string[]> = {};

    Object.entries(requiredKeys).forEach(([namespace, keys]) => {
      const namespaceUsedKeys = this.namespaceKeys.get(namespace as TranslationNamespace) || new Set();
      const missingInNamespace = keys.filter(key => !namespaceUsedKeys.has(key));

      if (missingInNamespace.length > 0) {
        missing[namespace] = missingInNamespace;
      }
    });

    return missing as Record<TranslationNamespace, string[]>;
  }
}

// Translation validator for compile-time checking
export class TranslationValidator {
  private errors: Array<{
    type: 'missing_key' | 'unused_key' | 'invalid_namespace';
    namespace: string;
    key: string;
    file?: string;
    line?: number;
  }> = [];

  // Validate translation completeness
  public async validateTranslations(
    locale: string,
    namespaces: TranslationNamespace[]
  ): Promise<boolean> {
    let isValid = true;

    for (const namespace of namespaces) {
      try {
        // In real implementation, load and validate actual translation files
        const translations = await this.loadTranslationFile(locale, namespace);

        if (!translations) {
          this.errors.push({
            type: 'missing_key',
            namespace,
            key: '*',
          });
          isValid = false;
        }
      } catch (error) {
        this.errors.push({
          type: 'invalid_namespace',
          namespace,
          key: '',
        });
        isValid = false;
      }
    }

    return isValid;
  }

  // Load translation file (mock implementation)
  private async loadTranslationFile(locale: string, namespace: string) {
    try {
      // Simulate loading translation file
      const response = await fetch(`/messages/${locale}.json`);
      if (!response.ok) throw new Error('Failed to load');

      const data = await response.json();
      return data[namespace];
    } catch {
      return null;
    }
  }

  // Get validation errors
  public getErrors() {
    return this.errors;
  }

  // Clear errors
  public clearErrors() {
    this.errors = [];
  }

  // Generate validation report
  public generateReport(): string {
    const errorsByType = this.errors.reduce((acc, error) => {
      if (!acc[error.type]) acc[error.type] = [];
      acc[error.type].push(error);
      return acc;
    }, {} as Record<string, typeof this.errors>);

    let report = '# Translation Validation Report\n\n';

    Object.entries(errorsByType).forEach(([type, errors]) => {
      report += `## ${type.replace('_', ' ').toUpperCase()}\n\n`;
      errors.forEach(error => {
        report += `- ${error.namespace}.${error.key}`;
        if (error.file) report += ` (${error.file}:${error.line})`;
        report += '\n';
      });
      report += '\n';
    });

    return report;
  }
}

// Performance monitor for translation loading
export class TranslationPerformanceMonitor {
  private metrics: Map<string, {
    loadTime: number;
    cacheHits: number;
    cacheMisses: number;
    errors: number;
  }> = new Map();

  // Record translation load time
  public recordLoadTime(namespace: string, loadTime: number): void {
    const current = this.metrics.get(namespace) || {
      loadTime: 0,
      cacheHits: 0,
      cacheMisses: 0,
      errors: 0,
    };

    this.metrics.set(namespace, {
      ...current,
      loadTime: (current.loadTime + loadTime) / 2, // Moving average
    });
  }

  // Record cache hit
  public recordCacheHit(namespace: string): void {
    const current = this.metrics.get(namespace) || {
      loadTime: 0,
      cacheHits: 0,
      cacheMisses: 0,
      errors: 0,
    };

    this.metrics.set(namespace, {
      ...current,
      cacheHits: current.cacheHits + 1,
    });
  }

  // Record cache miss
  public recordCacheMiss(namespace: string): void {
    const current = this.metrics.get(namespace) || {
      loadTime: 0,
      cacheHits: 0,
      cacheMisses: 0,
      errors: 0,
    };

    this.metrics.set(namespace, {
      ...current,
      cacheMisses: current.cacheMisses + 1,
    });
  }

  // Record translation error
  public recordError(namespace: string): void {
    const current = this.metrics.get(namespace) || {
      loadTime: 0,
      cacheHits: 0,
      cacheMisses: 0,
      errors: 0,
    };

    this.metrics.set(namespace, {
      ...current,
      errors: current.errors + 1,
    });
  }

  // Get performance metrics
  public getMetrics() {
    const total = Array.from(this.metrics.values());
    const avgLoadTime = total.reduce((sum, m) => sum + m.loadTime, 0) / total.length;
    const totalCacheHits = total.reduce((sum, m) => sum + m.cacheHits, 0);
    const totalCacheMisses = total.reduce((sum, m) => sum + m.cacheMisses, 0);
    const cacheHitRate = totalCacheHits / (totalCacheHits + totalCacheMisses);

    return {
      averageLoadTime: avgLoadTime,
      cacheHitRate: isNaN(cacheHitRate) ? 0 : cacheHitRate,
      totalErrors: total.reduce((sum, m) => sum + m.errors, 0),
      namespacesLoaded: this.metrics.size,
      detailed: Object.fromEntries(this.metrics),
    };
  }

  // Reset metrics
  public reset(): void {
    this.metrics.clear();
  }
}

// Global instances for development
export const translationExtractor = new TranslationKeyExtractor();
export const translationValidator = new TranslationValidator();
export const performanceMonitor = new TranslationPerformanceMonitor();

// Development helper to log translation usage
export function logTranslationUsage(namespace: string, key: string): void {
  if (process.env.NODE_ENV === 'development') {
    translationExtractor.trackKeyUsage(namespace as TranslationNamespace, key);
    performanceMonitor.recordCacheHit(namespace);
  }
}

// Development helper to warn about missing translations
export function warnMissingTranslation(namespace: string, key: string): void {
  if (process.env.NODE_ENV === 'development') {
    console.warn(`🌐 Missing translation: ${namespace}.${key}`);
    performanceMonitor.recordError(namespace);
  }
}

// Export development tools only in development
export const devTools = process.env.NODE_ENV === 'development' ? {
  extractor: translationExtractor,
  validator: translationValidator,
  monitor: performanceMonitor,
  logUsage: logTranslationUsage,
  warnMissing: warnMissingTranslation,
} : null;