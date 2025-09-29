#!/usr/bin/env node

// Translation CLI utility for development
// Usage: npx ts-node src/scripts/translation-cli.ts [command] [options]

import fs from 'fs/promises';
import path from 'path';
// import { glob } from 'glob'; // Will need to install if using

interface TranslationFile {
  [key: string]: any;
}

interface CLIOptions {
  locale?: string;
  namespace?: string;
  output?: string;
  format?: 'json' | 'csv' | 'xlsx';
}

class TranslationCLI {
  private messagesDir = path.join(process.cwd(), 'messages');
  private srcDir = path.join(process.cwd(), 'src');

  // Extract all translation keys from source code
  async extractKeys(): Promise<Record<string, string[]>> {
    console.log('🔍 Extracting translation keys from source code...');

    // Mock file discovery - in real implementation, use glob or fs.readdir
    const files = ['app-sidebar.tsx', 'login-form.tsx', 'register-form.tsx']; // Mock for now

    const keysByFile: Record<string, string[]> = {};
    const allKeys = new Set<string>();

    for (const file of files) {
      const filePath = path.join(this.srcDir, file);
      const content = await fs.readFile(filePath, 'utf-8');

      const keys = this.extractKeysFromContent(content);
      if (keys.length > 0) {
        keysByFile[file] = keys;
        keys.forEach(key => allKeys.add(key));
      }
    }

    console.log(`✅ Found ${allKeys.size} unique translation keys in ${Object.keys(keysByFile).length} files`);

    return keysByFile;
  }

  // Extract translation keys from file content
  private extractKeysFromContent(content: string): string[] {
    const keys: string[] = [];

    // Pattern to match translation usage
    const patterns = [
      // useTypedTranslations('namespace')('key')
      /useTypedTranslations\(['"`]([^'"`]+)['"`]\)\(['"`]([^'"`]+)['"`]\)/g,
      // t('key') calls
      /\bt\(['"`]([^'"`]+)['"`]\)/g,
      // Translation object access: commonT('key')
      /\w+T\(['"`]([^'"`]+)['"`]\)/g,
    ];

    patterns.forEach(pattern => {
      let match;
      while ((match = pattern.exec(content)) !== null) {
        if (match[2]) {
          // Namespace.key format
          keys.push(`${match[1]}.${match[2]}`);
        } else {
          // Just key
          keys.push(match[1]);
        }
      }
    });

    return [...new Set(keys)];
  }

  // Validate translation completeness
  async validateTranslations(options: CLIOptions = {}): Promise<void> {
    console.log('🔍 Validating translation completeness...');

    const locales = options.locale ? [options.locale] : ['ru', 'en', 'uz'];
    const extractedKeys = await this.extractKeys();
    const allUsedKeys = new Set(Object.values(extractedKeys).flat());

    const results: Record<string, any> = {};

    for (const locale of locales) {
      console.log(`\n📝 Checking ${locale} translations...`);

      const translationFile = path.join(this.messagesDir, `${locale}.json`);

      try {
        const content = await fs.readFile(translationFile, 'utf-8');
        const translations = JSON.parse(content);

        const flatKeys = this.flattenTranslationKeys(translations);
        const availableKeys = new Set(flatKeys);

        const missing = Array.from(allUsedKeys).filter(key => !availableKeys.has(key));
        const unused = Array.from(availableKeys).filter(key => !allUsedKeys.has(key));

        results[locale] = {
          total: availableKeys.size,
          used: allUsedKeys.size,
          missing: missing.length,
          unused: unused.length,
          missingKeys: missing,
          unusedKeys: unused,
        };

        console.log(`  ✅ Total keys: ${availableKeys.size}`);
        console.log(`  🔸 Used keys: ${allUsedKeys.size}`);
        console.log(`  ❌ Missing: ${missing.length}`);
        console.log(`  ⚠️  Unused: ${unused.length}`);

        if (missing.length > 0) {
          console.log(`  Missing keys: ${missing.slice(0, 5).join(', ')}${missing.length > 5 ? '...' : ''}`);
        }

      } catch (error) {
        console.error(`  ❌ Failed to load ${locale} translations:`, error);
        results[locale] = { error: 'Failed to load' };
      }
    }

    // Save validation report
    if (options.output) {
      await this.saveReport(results, options.output, options.format || 'json');
    }
  }

  // Flatten nested translation keys
  private flattenTranslationKeys(obj: any, prefix = ''): string[] {
    const keys: string[] = [];

    Object.keys(obj).forEach(key => {
      const fullKey = prefix ? `${prefix}.${key}` : key;

      if (typeof obj[key] === 'object' && obj[key] !== null) {
        keys.push(...this.flattenTranslationKeys(obj[key], fullKey));
      } else {
        keys.push(fullKey);
      }
    });

    return keys;
  }

  // Generate missing translation keys
  async generateMissingKeys(locale: string = 'en'): Promise<void> {
    console.log(`🔧 Generating missing translation keys for ${locale}...`);

    const extractedKeys = await this.extractKeys();
    const allUsedKeys = new Set(Object.values(extractedKeys).flat());

    const translationFile = path.join(this.messagesDir, `${locale}.json`);
    let translations: TranslationFile = {};

    try {
      const content = await fs.readFile(translationFile, 'utf-8');
      translations = JSON.parse(content);
    } catch {
      console.log(`📝 Creating new translation file for ${locale}`);
    }

    const flatKeys = this.flattenTranslationKeys(translations);
    const availableKeys = new Set(flatKeys);

    let addedCount = 0;

    // Add missing keys with placeholder values
    for (const key of allUsedKeys) {
      if (!availableKeys.has(key)) {
        this.setNestedKey(translations, key, `TODO: ${key}`);
        addedCount++;
      }
    }

    if (addedCount > 0) {
      await fs.writeFile(
        translationFile,
        JSON.stringify(translations, null, 2),
        'utf-8'
      );
      console.log(`✅ Added ${addedCount} missing translation keys to ${locale}.json`);
    } else {
      console.log(`✅ No missing keys found for ${locale}`);
    }
  }

  // Set nested key in object
  private setNestedKey(obj: any, key: string, value: any): void {
    const keys = key.split('.');
    let current = obj;

    for (let i = 0; i < keys.length - 1; i++) {
      const k = keys[i];
      if (!(k in current) || typeof current[k] !== 'object') {
        current[k] = {};
      }
      current = current[k];
    }

    current[keys[keys.length - 1]] = value;
  }

  // Save report in various formats
  private async saveReport(data: any, outputPath: string, format: string): Promise<void> {
    const fullPath = path.resolve(outputPath);

    switch (format) {
      case 'json':
        await fs.writeFile(fullPath, JSON.stringify(data, null, 2));
        break;
      case 'csv':
        // Simple CSV export
        const csv = this.convertToCSV(data);
        await fs.writeFile(fullPath, csv);
        break;
      default:
        await fs.writeFile(fullPath, JSON.stringify(data, null, 2));
    }

    console.log(`📊 Report saved to ${fullPath}`);
  }

  // Convert data to CSV format
  private convertToCSV(data: any): string {
    const rows = ['Locale,Total Keys,Used Keys,Missing Keys,Unused Keys'];

    Object.entries(data).forEach(([locale, stats]: [string, any]) => {
      if (stats.error) {
        rows.push(`${locale},ERROR,ERROR,ERROR,ERROR`);
      } else {
        rows.push(`${locale},${stats.total},${stats.used},${stats.missing},${stats.unused}`);
      }
    });

    return rows.join('\n');
  }

  // Run CLI command
  async run(command: string, options: CLIOptions = {}): Promise<void> {
    console.log(`🌐 Translation CLI - ${command}`);

    switch (command) {
      case 'extract':
        await this.extractKeys();
        break;
      case 'validate':
        await this.validateTranslations(options);
        break;
      case 'generate':
        await this.generateMissingKeys(options.locale);
        break;
      case 'stats':
        await this.showStats();
        break;
      default:
        this.showHelp();
    }
  }

  // Show usage statistics
  private async showStats(): Promise<void> {
    console.log('📊 Translation Statistics\n');

    const locales = ['ru', 'en', 'uz'];

    for (const locale of locales) {
      try {
        const file = await fs.readFile(path.join(this.messagesDir, `${locale}.json`), 'utf-8');
        const translations = JSON.parse(file);
        const keys = this.flattenTranslationKeys(translations);

        console.log(`${locale.toUpperCase()}: ${keys.length} keys`);

        // Show namespace breakdown
        const namespaces = this.getNamespaceBreakdown(translations);
        Object.entries(namespaces).forEach(([ns, count]) => {
          console.log(`  - ${ns}: ${count} keys`);
        });
        console.log('');

      } catch (error) {
        console.error(`❌ Failed to load ${locale}:`, error);
      }
    }
  }

  // Get namespace breakdown
  private getNamespaceBreakdown(translations: any): Record<string, number> {
    const breakdown: Record<string, number> = {};

    Object.keys(translations).forEach(namespace => {
      if (typeof translations[namespace] === 'object') {
        breakdown[namespace] = Object.keys(translations[namespace]).length;
      }
    });

    return breakdown;
  }

  // Show help
  private showHelp(): void {
    console.log(`
🌐 Translation CLI Commands:

  extract              Extract translation keys from source code
  validate [options]   Validate translation completeness
  generate [locale]    Generate missing translation keys
  stats                Show translation statistics

Options:
  --locale <locale>    Target specific locale (ru, en, uz)
  --namespace <ns>     Target specific namespace
  --output <path>      Output file for reports
  --format <format>    Output format (json, csv)

Examples:
  npx ts-node src/scripts/translation-cli.ts validate --output report.json
  npx ts-node src/scripts/translation-cli.ts generate en
  npx ts-node src/scripts/translation-cli.ts stats
    `);
  }
}

// Main CLI execution
if (require.main === module) {
  const cli = new TranslationCLI();
  const command = process.argv[2] || 'help';

  const options: CLIOptions = {};

  // Parse command line options
  for (let i = 3; i < process.argv.length; i += 2) {
    const flag = process.argv[i];
    const value = process.argv[i + 1];

    switch (flag) {
      case '--locale':
        options.locale = value;
        break;
      case '--namespace':
        options.namespace = value;
        break;
      case '--output':
        options.output = value;
        break;
      case '--format':
        options.format = value as 'json' | 'csv' | 'xlsx';
        break;
    }
  }

  cli.run(command, options).catch(console.error);
}

export { TranslationCLI };