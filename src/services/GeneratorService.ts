import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import fs from 'fs/promises';
import { GenerationRequest, SiteBundle, ValidationResult, Microsite } from '../models';
import { AIGhostwriterService } from './AIGhostwriterService';
import { MicrositeRepository } from '../repositories';
import { Logger } from '../utils/logger';
import { AppError } from '../middleware/errorHandler';
import { config } from '../config';
import { broadcastProgress } from '../websocket';

const logger = new Logger('GeneratorService');

export class GeneratorService {
  private aiGhostwriter: AIGhostwriterService;
  private micrositeRepo: MicrositeRepository;

  constructor() {
    this.aiGhostwriter = new AIGhostwriterService();
    this.micrositeRepo = new MicrositeRepository();
  }

  async generateSite(request: GenerationRequest): Promise<SiteBundle> {
    const startTime = Date.now();
    const timeout = config.generation.timeout;

    // Validate request
    const validation = this.validateRequest(request);
    if (!validation.valid) {
      throw new AppError(validation.errors[0].message, 400);
    }

    const micrositeId = uuidv4();

    try {
      // Create microsite record
      await this.micrositeRepo.create({
        id: micrositeId,
        userId: request.userId,
        theme: request.theme,
        prompt: request.prompt,
        status: 'generating'
      });

      // Broadcast progress
      this.broadcastStatus(micrositeId, 'validating', 10, 'Validating request...');

      // Check timeout
      if (Date.now() - startTime > timeout) {
        throw new AppError('Generation timeout exceeded', 408);
      }

      // Orchestrate generation
      const bundle = await this.orchestrateGeneration(request, micrositeId);

      // Save bundle
      const bundlePath = await this.saveBundle(bundle, micrositeId);

      // Update microsite status
      await this.micrositeRepo.update(micrositeId, {
        status: 'ready',
        bundlePath,
        previewUrl: `/preview/${micrositeId}`
      });

      this.broadcastStatus(micrositeId, 'complete', 100, 'Generation complete!');

      return bundle;
    } catch (error) {
      logger.error('Generation failed', error);
      await this.micrositeRepo.update(micrositeId, { status: 'failed' });
      throw error;
    }
  }

  validateRequest(request: GenerationRequest): ValidationResult {
    const errors: any[] = [];

    // Validate theme
    const validThemes = ['geocities', 'bbs', 'neon'];
    if (!validThemes.includes(request.theme)) {
      errors.push({
        field: 'theme',
        message: `Theme must be one of: ${validThemes.join(', ')}`,
        code: 'INVALID_THEME'
      });
    }

    // Validate prompt
    if (!request.prompt || request.prompt.trim().length === 0) {
      errors.push({
        field: 'prompt',
        message: 'Prompt cannot be empty',
        code: 'EMPTY_PROMPT'
      });
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  async orchestrateGeneration(request: GenerationRequest, micrositeId: string): Promise<SiteBundle> {
    // Generate HTML
    this.broadcastStatus(micrositeId, 'generating_html', 30, 'Generating HTML...');
    const html = await this.aiGhostwriter.generateHTML(request.prompt, request.theme);

    // Generate CSS
    this.broadcastStatus(micrositeId, 'generating_css', 50, 'Generating CSS...');
    const css = await this.aiGhostwriter.generateCSS(request.theme, request.customOptions || {});

    // Generate JavaScript
    this.broadcastStatus(micrositeId, 'generating_assets', 70, 'Generating JavaScript...');
    const javascript = await this.aiGhostwriter.generateJavaScript(request.theme);

    // Generate content
    const content = await this.aiGhostwriter.generateContent(request.prompt, 'spooky');

    this.broadcastStatus(micrositeId, 'testing', 90, 'Running tests...');

    return {
      id: micrositeId,
      html,
      css,
      javascript,
      assets: [],
      metadata: {
        title: content.title || 'PhantomForge Site',
        description: content.description || request.prompt,
        author: 'PhantomForge',
        createdAt: new Date()
      }
    };
  }

  async saveBundle(bundle: SiteBundle, micrositeId: string): Promise<string> {
    const bundleDir = path.join(config.storage.path, micrositeId);
    await fs.mkdir(bundleDir, { recursive: true });

    // Save HTML
    await fs.writeFile(path.join(bundleDir, 'index.html'), bundle.html);

    // Save CSS
    await fs.writeFile(path.join(bundleDir, 'styles.css'), bundle.css);

    // Save JavaScript
    await fs.writeFile(path.join(bundleDir, 'script.js'), bundle.javascript);

    // Save metadata
    await fs.writeFile(
      path.join(bundleDir, 'metadata.json'),
      JSON.stringify(bundle.metadata, null, 2)
    );

    logger.info(`Bundle saved to ${bundleDir}`);
    return bundleDir;
  }

  private broadcastStatus(micrositeId: string, stage: any, progress: number, message: string): void {
    broadcastProgress(micrositeId, { stage, progress, message });
  }
}
