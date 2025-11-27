import sharp from 'sharp';
import path from 'path';
import fs from 'fs/promises';
import { HookConfig, HookContext, Asset } from '../models';
import { MCPService } from './MCPService';
import { Logger } from '../utils/logger';
import { config } from '../config';

const logger = new Logger('HookService');

export class HookService {
  private hooks: Map<string, HookConfig> = new Map();
  private mcpService: MCPService;

  constructor() {
    this.mcpService = new MCPService();
  }

  registerHook(hookConfig: HookConfig): void {
    this.hooks.set(hookConfig.name, hookConfig);
    logger.info(`Hook registered: ${hookConfig.name}`);
  }

  async executeHook(hookName: string, context: HookContext): Promise<void> {
    const hook = this.hooks.get(hookName);
    if (!hook) {
      logger.warn(`Hook not found: ${hookName}`);
      return;
    }

    try {
      logger.info(`Executing hook: ${hookName}`);

      // Execute based on hook type
      if (hookName === 'generate_thumbnails') {
        await this.generateThumbnails(context.filePath!);
      } else if (hookName === 'convert_to_ansi') {
        await this.convertToANSI(context.filePath!);
      }

      logger.info(`Hook completed: ${hookName}`);
    } catch (error) {
      this.handleHookFailure(error as Error, hookName);
    }
  }

  async generateThumbnails(imagePath: string): Promise<string[]> {
    const sizes = [150, 300, 600];
    const thumbnails: string[] = [];
    const dir = path.dirname(imagePath);
    const ext = path.extname(imagePath);
    const basename = path.basename(imagePath, ext);

    // Process thumbnails in parallel (max 5 concurrent)
    const semaphore = new Semaphore(config.generation.maxConcurrentHooks);

    const promises = sizes.map(async (size) => {
      await semaphore.acquire();
      try {
        const outputPath = path.join(dir, `${basename}_${size}w${ext}`);
        
        await sharp(imagePath)
          .resize(size, null, { withoutEnlargement: true })
          .toFile(outputPath);

        thumbnails.push(outputPath);
        logger.info(`Generated thumbnail: ${size}px`);
      } finally {
        semaphore.release();
      }
    });

    await Promise.all(promises);
    return thumbnails;
  }

  async convertToANSI(imagePath: string): Promise<string> {
    try {
      const imageBuffer = await fs.readFile(imagePath);
      const ansiArt = await this.mcpService.convertToANSI(imageBuffer);

      const outputPath = imagePath.replace(path.extname(imagePath), '.txt');
      await fs.writeFile(outputPath, ansiArt);

      logger.info(`ANSI art generated: ${outputPath}`);
      return ansiArt;
    } catch (error) {
      logger.error('ANSI conversion failed', error);
      throw error;
    }
  }

  async updateManifest(assets: Asset[]): Promise<void> {
    const manifestPath = path.join(config.storage.path, 'manifest.json');
    
    try {
      let manifest: any = { assets: [] };
      
      try {
        const existing = await fs.readFile(manifestPath, 'utf-8');
        manifest = JSON.parse(existing);
      } catch {
        // Manifest doesn't exist yet
      }

      manifest.assets = [...manifest.assets, ...assets];
      manifest.updatedAt = new Date().toISOString();

      await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2));
      logger.info('Manifest updated');
    } catch (error) {
      logger.error('Failed to update manifest', error);
      throw error;
    }
  }

  handleHookFailure(error: Error, hookName: string): void {
    logger.error(`Hook failed: ${hookName}`, error);
    // Don't throw - hooks should not block the main process
  }
}

// Semaphore for limiting concurrent operations
class Semaphore {
  private permits: number;
  private queue: Array<() => void> = [];

  constructor(permits: number) {
    this.permits = permits;
  }

  async acquire(): Promise<void> {
    if (this.permits > 0) {
      this.permits--;
      return Promise.resolve();
    }

    return new Promise<void>((resolve) => {
      this.queue.push(resolve);
    });
  }

  release(): void {
    this.permits++;
    const resolve = this.queue.shift();
    if (resolve) {
      this.permits--;
      resolve();
    }
  }
}
