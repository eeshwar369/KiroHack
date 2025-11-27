import { Router, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { MicrositeRepository } from '../repositories';
import { GeneratorService } from '../services/GeneratorService';
import { asyncHandler, AppError } from '../middleware/errorHandler';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();
const micrositeRepo = new MicrositeRepository();
const generatorService = new GeneratorService();

// All routes require authentication
router.use(authenticate);

// Create microsite
router.post('/', asyncHandler(async (req: AuthRequest, res: Response) => {
  const { theme, prompt, customOptions } = req.body;

  if (!theme || !prompt) {
    throw new AppError('Theme and prompt are required', 400);
  }

  const bundle = await generatorService.generateSite({
    userId: req.userId!,
    theme,
    prompt,
    customOptions
  });

  const microsite = await micrositeRepo.findById(bundle.id);

  res.status(201).json({
    success: true,
    microsite
  });
}));

// Get user's microsites
router.get('/', asyncHandler(async (req: AuthRequest, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const pageSize = parseInt(req.query.pageSize as string) || 12;

  const result = await micrositeRepo.findByUserId(req.userId!, page, pageSize);

  res.json({
    success: true,
    ...result,
    page,
    pageSize,
    totalPages: Math.ceil(result.total / pageSize)
  });
}));

// Get microsite by ID
router.get('/:id', asyncHandler(async (req: AuthRequest, res: Response) => {
  const microsite = await micrositeRepo.findById(req.params.id);

  if (!microsite) {
    throw new AppError('Microsite not found', 404);
  }

  if (microsite.userId !== req.userId) {
    throw new AppError('Unauthorized', 403);
  }

  res.json({
    success: true,
    microsite
  });
}));

// Update microsite
router.put('/:id', asyncHandler(async (req: AuthRequest, res: Response) => {
  const { prompt } = req.body;

  const microsite = await micrositeRepo.findById(req.params.id);

  if (!microsite) {
    throw new AppError('Microsite not found', 404);
  }

  if (microsite.userId !== req.userId) {
    throw new AppError('Unauthorized', 403);
  }

  // Regenerate with new prompt
  const bundle = await generatorService.generateSite({
    userId: req.userId!,
    theme: microsite.theme,
    prompt,
    customOptions: {}
  });

  const updated = await micrositeRepo.update(req.params.id, {
    prompt,
    status: 'ready'
  });

  res.json({
    success: true,
    microsite: updated
  });
}));

// Delete microsite
router.delete('/:id', asyncHandler(async (req: AuthRequest, res: Response) => {
  const microsite = await micrositeRepo.findById(req.params.id);

  if (!microsite) {
    throw new AppError('Microsite not found', 404);
  }

  if (microsite.userId !== req.userId) {
    throw new AppError('Unauthorized', 403);
  }

  const startTime = Date.now();
  await micrositeRepo.delete(req.params.id);
  const duration = Date.now() - startTime;

  if (duration > 5000) {
    console.warn(`Delete operation took ${duration}ms (exceeds 5s requirement)`);
  }

  res.json({
    success: true,
    message: 'Microsite deleted'
  });
}));

// Search microsites
router.get('/search', asyncHandler(async (req: AuthRequest, res: Response) => {
  const query = req.query.q as string;
  const theme = req.query.theme as string;
  const dateFrom = req.query.dateFrom ? new Date(req.query.dateFrom as string) : undefined;

  if (!query) {
    throw new AppError('Search query is required', 400);
  }

  const microsites = await micrositeRepo.search(req.userId!, query, theme, dateFrom);

  res.json({
    success: true,
    microsites
  });
}));

// Get preview
router.get('/:id/preview', asyncHandler(async (req: AuthRequest, res: Response) => {
  const microsite = await micrositeRepo.findById(req.params.id);

  if (!microsite) {
    throw new AppError('Microsite not found', 404);
  }

  if (microsite.userId !== req.userId) {
    throw new AppError('Unauthorized', 403);
  }

  res.json({
    success: true,
    previewUrl: microsite.previewUrl || `/preview/${microsite.id}`
  });
}));

// Export microsite
router.post('/:id/export', asyncHandler(async (req: AuthRequest, res: Response) => {
  const microsite = await micrositeRepo.findById(req.params.id);

  if (!microsite) {
    throw new AppError('Microsite not found', 404);
  }

  if (microsite.userId !== req.userId) {
    throw new AppError('Unauthorized', 403);
  }

  // Generate download URL (valid for 7 days)
  const downloadUrl = `/downloads/${microsite.id}.zip`;
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  res.json({
    success: true,
    downloadUrl,
    expiresAt
  });
}));

export default router;
