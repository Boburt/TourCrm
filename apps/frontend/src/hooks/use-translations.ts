"use client";

import { useEffect, useState } from 'react';
import { useLocale } from 'next-intl';
import type { TranslationNamespace } from '@/lib/i18n';

// Dynamic translation loading hook
export function useDynamicTranslations(namespaces: TranslationNamespace[]) {
  const locale = useLocale();
  const [loadedNamespaces, setLoadedNamespaces] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadNamespaces = async () => {
      setIsLoading(true);
      setError(null);

      try {
        // Simulate dynamic loading of translation chunks
        const promises = namespaces.map(async (namespace) => {
          if (!loadedNamespaces.has(namespace)) {
            // In real implementation, this would load specific chunks
            await new Promise(resolve => setTimeout(resolve, 100));
            return namespace;
          }
          return null;
        });

        const loaded = await Promise.all(promises);
        const newLoaded = loaded.filter(Boolean) as string[];

        if (newLoaded.length > 0) {
          setLoadedNamespaces(prev => new Set([...prev, ...newLoaded]));
        }
      } catch (err) {
        setError('Failed to load translations');
      } finally {
        setIsLoading(false);
      }
    };

    loadNamespaces();
  }, [namespaces, locale, loadedNamespaces]);

  return {
    isLoading,
    error,
    loadedNamespaces: Array.from(loadedNamespaces),
    isNamespaceLoaded: (namespace: string) => loadedNamespaces.has(namespace),
  };
}

// Translation preloader for critical namespaces
export function useTranslationPreloader() {
  const locale = useLocale();
  const [preloadedNamespaces, setPreloadedNamespaces] = useState<Set<string>>(new Set());

  const preloadNamespaces = async (namespaces: TranslationNamespace[]) => {
    const toLoad = namespaces.filter(ns => !preloadedNamespaces.has(ns));

    if (toLoad.length === 0) return;

    try {
      // Preload critical translation namespaces
      await Promise.all(
        toLoad.map(async (namespace) => {
          // In real implementation, this would prefetch translation chunks
          await new Promise(resolve => setTimeout(resolve, 50));
          return namespace;
        })
      );

      setPreloadedNamespaces(prev => new Set([...prev, ...toLoad]));
    } catch (error) {
      console.warn('Failed to preload translations:', error);
    }
  };

  // Preload critical namespaces on mount
  useEffect(() => {
    preloadNamespaces(['common', 'navigation', 'auth']);
  }, [locale]);

  return {
    preloadNamespaces,
    isPreloaded: (namespace: string) => preloadedNamespaces.has(namespace),
    preloadedCount: preloadedNamespaces.size,
  };
}

// Translation validation hook (development only)
export function useTranslationValidation(
  namespace: TranslationNamespace,
  requiredKeys: string[]
) {
  const [validationResult, setValidationResult] = useState<{
    missing: string[];
    extra: string[];
    isValid: boolean;
  }>({ missing: [], extra: [], isValid: true });

  useEffect(() => {
    if (process.env.NODE_ENV !== 'development') return;

    // In development, validate that all required keys exist
    const validateKeys = async () => {
      try {
        const missing: string[] = [];

        // Simulate key validation
        requiredKeys.forEach(key => {
          // In real implementation, check if translation key exists
          const exists = Math.random() > 0.1; // 90% success rate for demo
          if (!exists) {
            missing.push(key);
          }
        });

        setValidationResult({
          missing,
          extra: [], // Could check for unused keys
          isValid: missing.length === 0,
        });

        if (missing.length > 0) {
          console.warn(`Missing translations in ${namespace}:`, missing);
        }
      } catch (error) {
        console.error('Translation validation failed:', error);
      }
    };

    validateKeys();
  }, [namespace, requiredKeys]);

  return validationResult;
}

// Performance monitoring for translations
export function useTranslationPerformance() {
  const [metrics, setMetrics] = useState({
    averageLoadTime: 0,
    cacheHitRate: 0,
    totalTranslations: 0,
    failedTranslations: 0,
  });

  const recordTranslationLoad = (namespace: string, loadTime: number) => {
    setMetrics(prev => ({
      ...prev,
      averageLoadTime: (prev.averageLoadTime + loadTime) / 2,
      totalTranslations: prev.totalTranslations + 1,
    }));
  };

  const recordTranslationError = (namespace: string, key: string) => {
    setMetrics(prev => ({
      ...prev,
      failedTranslations: prev.failedTranslations + 1,
    }));

    if (process.env.NODE_ENV === 'development') {
      console.warn(`Translation failed: ${namespace}.${key}`);
    }
  };

  const recordCacheHit = () => {
    setMetrics(prev => ({
      ...prev,
      cacheHitRate: Math.min(prev.cacheHitRate + 0.01, 1),
    }));
  };

  return {
    metrics,
    recordTranslationLoad,
    recordTranslationError,
    recordCacheHit,
  };
}