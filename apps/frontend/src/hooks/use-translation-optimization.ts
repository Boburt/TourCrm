"use client";

import { useEffect, useState, useCallback } from 'react';
import { useLocale } from 'next-intl';
import type { TranslationNamespace } from '@/lib/i18n';

// Translation chunk loader for performance optimization
interface TranslationChunk {
  namespace: TranslationNamespace;
  priority: 'critical' | 'high' | 'normal' | 'low';
  size: number;
  loadTime?: number;
}

// Critical namespaces that should be loaded immediately
const CRITICAL_NAMESPACES: TranslationNamespace[] = ['common', 'navigation', 'auth'];

// High priority namespaces for main features
const HIGH_PRIORITY_NAMESPACES: TranslationNamespace[] = ['dashboard', 'clients', 'bookings'];

// Normal priority namespaces
const NORMAL_PRIORITY_NAMESPACES: TranslationNamespace[] = ['tours', 'hotels', 'guides'];

// Low priority namespaces (loaded on demand)
const LOW_PRIORITY_NAMESPACES: TranslationNamespace[] = [
  'finance', 'campaigns', 'employees', 'loyalty', 'flights', 'opportunities', 'representatives'
];

export function useTranslationOptimization() {
  const locale = useLocale();
  const [loadedChunks, setLoadedChunks] = useState<Map<string, TranslationChunk>>(new Map());
  const [isPreloading, setIsPreloading] = useState(false);
  const [loadingQueue, setLoadingQueue] = useState<TranslationNamespace[]>([]);

  // Load translation chunk with performance monitoring
  const loadChunk = useCallback(async (namespace: TranslationNamespace, priority: TranslationChunk['priority'] = 'normal') => {
    const chunkKey = `${locale}-${namespace}`;

    if (loadedChunks.has(chunkKey)) {
      return; // Already loaded
    }

    const startTime = performance.now();

    try {
      // Simulate chunk loading - in real implementation, this would be dynamic import
      await new Promise(resolve => setTimeout(resolve, Math.random() * 100 + 50));

      const endTime = performance.now();
      const loadTime = endTime - startTime;

      const chunk: TranslationChunk = {
        namespace,
        priority,
        size: Math.floor(Math.random() * 5000 + 1000), // Mock size in bytes
        loadTime,
      };

      setLoadedChunks(prev => new Map(prev).set(chunkKey, chunk));

      if (process.env.NODE_ENV === 'development') {
        console.log(`📦 Loaded translation chunk: ${namespace} (${loadTime.toFixed(2)}ms)`);
      }

    } catch (error) {
      console.error(`Failed to load translation chunk: ${namespace}`, error);
    }
  }, [locale, loadedChunks]);

  // Preload critical namespaces
  const preloadCriticalNamespaces = useCallback(async () => {
    setIsPreloading(true);

    try {
      // Load critical namespaces in parallel
      await Promise.all(
        CRITICAL_NAMESPACES.map(ns => loadChunk(ns, 'critical'))
      );

      // Load high priority namespaces
      await Promise.all(
        HIGH_PRIORITY_NAMESPACES.map(ns => loadChunk(ns, 'high'))
      );

      if (process.env.NODE_ENV === 'development') {
        console.log('✅ Critical translation chunks preloaded');
      }

    } finally {
      setIsPreloading(false);
    }
  }, [loadChunk]);

  // Load namespace on demand
  const loadNamespaceOnDemand = useCallback(async (namespace: TranslationNamespace) => {
    const priority = LOW_PRIORITY_NAMESPACES.includes(namespace) ? 'low' : 'normal';
    await loadChunk(namespace, priority);
  }, [loadChunk]);

  // Batch load multiple namespaces
  const batchLoadNamespaces = useCallback(async (namespaces: TranslationNamespace[]) => {
    setLoadingQueue(namespaces);

    try {
      // Load in batches to avoid overwhelming the browser
      const batchSize = 3;
      for (let i = 0; i < namespaces.length; i += batchSize) {
        const batch = namespaces.slice(i, i + batchSize);
        await Promise.all(batch.map(ns => loadChunk(ns)));

        // Small delay between batches
        if (i + batchSize < namespaces.length) {
          await new Promise(resolve => setTimeout(resolve, 10));
        }
      }
    } finally {
      setLoadingQueue([]);
    }
  }, [loadChunk]);

  // Preload on locale change
  useEffect(() => {
    preloadCriticalNamespaces();
  }, [locale, preloadCriticalNamespaces]);

  // Get loading statistics
  const getLoadingStats = useCallback(() => {
    const chunks = Array.from(loadedChunks.values());

    return {
      totalChunks: chunks.length,
      totalSize: chunks.reduce((sum, chunk) => sum + chunk.size, 0),
      averageLoadTime: chunks.length > 0
        ? chunks.reduce((sum, chunk) => sum + (chunk.loadTime || 0), 0) / chunks.length
        : 0,
      chunksByPriority: {
        critical: chunks.filter(c => c.priority === 'critical').length,
        high: chunks.filter(c => c.priority === 'high').length,
        normal: chunks.filter(c => c.priority === 'normal').length,
        low: chunks.filter(c => c.priority === 'low').length,
      },
      loadedNamespaces: chunks.map(c => c.namespace),
    };
  }, [loadedChunks]);

  // Check if namespace is loaded
  const isNamespaceLoaded = useCallback((namespace: TranslationNamespace) => {
    return loadedChunks.has(`${locale}-${namespace}`);
  }, [locale, loadedChunks]);

  // Get namespace loading priority
  const getNamespacePriority = useCallback((namespace: TranslationNamespace): TranslationChunk['priority'] => {
    if (CRITICAL_NAMESPACES.includes(namespace)) return 'critical';
    if (HIGH_PRIORITY_NAMESPACES.includes(namespace)) return 'high';
    if (NORMAL_PRIORITY_NAMESPACES.includes(namespace)) return 'normal';
    return 'low';
  }, []);

  return {
    // State
    isPreloading,
    loadingQueue,
    loadedChunks: Array.from(loadedChunks.values()),

    // Methods
    loadChunk,
    preloadCriticalNamespaces,
    loadNamespaceOnDemand,
    batchLoadNamespaces,
    isNamespaceLoaded,
    getNamespacePriority,
    getLoadingStats,
  };
}

// Translation cache optimization
const TRANSLATION_CACHE_SIZE = 100;
const translationCache = new Map<string, { value: string; timestamp: number; accessCount: number }>();

export function useTranslationCache() {
  // Get cached translation
  const getCached = useCallback((key: string): string | null => {
    const cached = translationCache.get(key);

    if (cached) {
      // Update access count and timestamp
      cached.accessCount++;
      cached.timestamp = Date.now();
      return cached.value;
    }

    return null;
  }, []);

  // Set cached translation
  const setCached = useCallback((key: string, value: string): void => {
    // Implement LRU cache eviction
    if (translationCache.size >= TRANSLATION_CACHE_SIZE) {
      // Remove least recently used item
      let oldestKey = '';
      let oldestTime = Date.now();

      for (const [k, v] of translationCache.entries()) {
        if (v.timestamp < oldestTime) {
          oldestTime = v.timestamp;
          oldestKey = k;
        }
      }

      if (oldestKey) {
        translationCache.delete(oldestKey);
      }
    }

    translationCache.set(key, {
      value,
      timestamp: Date.now(),
      accessCount: 1,
    });
  }, []);

  // Clear cache
  const clearCache = useCallback(() => {
    translationCache.clear();
  }, []);

  // Get cache statistics
  const getCacheStats = useCallback(() => {
    const entries = Array.from(translationCache.values());

    return {
      size: translationCache.size,
      maxSize: TRANSLATION_CACHE_SIZE,
      totalAccess: entries.reduce((sum, entry) => sum + entry.accessCount, 0),
      averageAccess: entries.length > 0
        ? entries.reduce((sum, entry) => sum + entry.accessCount, 0) / entries.length
        : 0,
      oldestEntry: Math.min(...entries.map(e => e.timestamp)),
      newestEntry: Math.max(...entries.map(e => e.timestamp)),
    };
  }, []);

  return {
    getCached,
    setCached,
    clearCache,
    getCacheStats,
  };
}