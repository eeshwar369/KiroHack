import axios, { AxiosError } from 'axios';
import { config } from '../config';
import { Logger } from '../utils/logger';

const logger = new Logger('MCPService');

interface CacheEntry {
  value: any;
  expiry: number;
}

export class MCPService {
  private cache: Map<string, CacheEntry> = new Map();

  async convertToANSI(imageData: Buffer): Promise<string> {
    const cacheKey = `ansi_${this.hashBuffer(imageData)}`;
    const cached = this.getFromCache(cacheKey);
    if (cached) return cached;

    try {
      const result = await this.callConnector(
        'ansi-converter',
        config.mcp.ansiConverterUrl,
        { image: imageData.toString('base64') }
      );

      this.cacheResult(cacheKey, result, config.cache.ttl);
      return result;
    } catch (error) {
      logger.error('ANSI conversion failed', error);
      return this.getFallbackANSI();
    }
  }

  async generateTTS(text: string, voice: string = 'spooky'): Promise<string> {
    const cacheKey = `tts_${text}_${voice}`;
    const cached = this.getFromCache(cacheKey);
    if (cached) return cached;

    try {
      const result = await this.callConnector(
        'tts-service',
        config.mcp.ttsServiceUrl,
        { text, voice }
      );

      this.cacheResult(cacheKey, result, config.cache.ttl);
      return result;
    } catch (error) {
      logger.error('TTS generation failed', error);
      return '';
    }
  }

  async fetchVintageFont(fontName: string): Promise<Buffer> {
    const cacheKey = `font_${fontName}`;
    const cached = this.getFromCache(cacheKey);
    if (cached) return Buffer.from(cached, 'base64');

    try {
      const result = await this.callConnector(
        'font-service',
        config.mcp.fontServiceUrl,
        { fontName }
      );

      const buffer = Buffer.from(result, 'base64');
      this.cacheResult(cacheKey, result, config.cache.ttl);
      return buffer;
    } catch (error) {
      logger.error('Font fetch failed', error);
      return Buffer.from('');
    }
  }

  async callConnector(name: string, url: string, params: any): Promise<any> {
    return this.executeWithRetry(async () => {
      const response = await axios.post(url, params, {
        timeout: config.mcp.timeout,
        headers: {
          'Content-Type': 'application/json'
        }
      });

      return response.data;
    }, name);
  }

  private async executeWithRetry<T>(
    operation: () => Promise<T>,
    connectorName: string,
    maxAttempts: number = config.mcp.retryAttempts
  ): Promise<T> {
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error as Error;
        logger.warn(`${connectorName} call failed (attempt ${attempt}/${maxAttempts})`, error);

        if (attempt < maxAttempts) {
          // Exponential backoff: 1s, 2s, 4s
          const delay = Math.pow(2, attempt - 1) * 1000;
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }

    throw lastError;
  }

  cacheResult(key: string, value: any, ttl: number): void {
    const expiry = Date.now() + (ttl * 1000);
    this.cache.set(key, { value, expiry });
  }

  private getFromCache(key: string): any | null {
    const entry = this.cache.get(key);
    if (!entry) return null;

    if (Date.now() > entry.expiry) {
      this.cache.delete(key);
      return null;
    }

    return entry.value;
  }

  private hashBuffer(buffer: Buffer): string {
    // Simple hash for caching
    return buffer.toString('base64').substring(0, 32);
  }

  private getFallbackANSI(): string {
    return `
╔════════════════════════════════════╗
║                                    ║
║     ANSI ART PLACEHOLDER           ║
║                                    ║
║     [Image conversion failed]      ║
║                                    ║
╚════════════════════════════════════╝
`;
  }
}
