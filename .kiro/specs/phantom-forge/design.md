# PhantomForge Design Document

## Overview

PhantomForge is a full-stack web application that generates retro-themed haunted microsites through AI-powered content generation. The system consists of an Angular frontend, Node.js/Express backend, MySQL database, and integration with external services via MCP connectors. The architecture emphasizes automation through agent hooks, quality enforcement through spec-driven CI, and aesthetic consistency through steering documents.

The application enables users to:
1. Select a retro theme (Geocities, BBS ANSI, 90s Neon)
2. Provide a creative prompt
3. Generate a complete microsite with HTML, CSS, JavaScript, and assets
4. Preview, test, and deploy the site to production hosting
5. Manage multiple microsites through a dashboard

## Architecture

### High-Level Architecture

```
┌─────────────────┐
│  Angular SPA    │
│  (Frontend)     │
└────────┬────────┘
         │ HTTP/REST
         ▼
┌─────────────────┐      ┌──────────────┐
│  Express API    │◄────►│    MySQL     │
│  (Backend)      │      │   Database   │
└────────┬────────┘      └──────────────┘
         │
         ├──► MCP Connectors (ANSI, TTS, Fonts)
         ├──► File Storage (Site Bundles)
         ├──► Deployment Services (Vercel/Netlify)
         └──► Agent Hooks (Asset Processing)
```

### Component Layers

1. **Presentation Layer** (Angular)
   - Dashboard component for microsite management
   - Generator component for site creation
   - Preview component for real-time rendering
   - Theme selector and configuration forms

2. **API Layer** (Express)
   - RESTful endpoints for CRUD operations
   - WebSocket for real-time generation updates
   - Authentication and authorization middleware
   - Request validation and error handling

3. **Service Layer** (Node.js)
   - Generator Service: Orchestrates site creation
   - AI Ghostwriter Service: Generates HTML/CSS/JS/content
   - MCP Service: Manages external tool integrations
   - Deployment Service: Handles hosting provider APIs
   - Hook Service: Executes automated workflows

4. **Data Layer** (MySQL)
   - Microsites table: Core site metadata
   - Users table: User accounts and preferences
   - Assets table: File references and checksums
   - Deployments table: Deployment history and URLs

5. **Storage Layer**
   - Local filesystem for development
   - Cloud storage (S3/GCS) for production
   - Organized by user_id/site_id/assets

## Components and Interfaces

### Frontend Components (Angular)

#### DashboardComponent
```typescript
interface DashboardComponent {
  microsites: Microsite[];
  currentPage: number;
  pageSize: number;
  
  loadMicrosites(): Promise<void>;
  deleteMicrosite(id: string): Promise<void>;
  searchMicrosites(query: string): void;
  navigateToDetail(id: string): void;
}
```

#### GeneratorComponent
```typescript
interface GeneratorComponent {
  themes: Theme[];
  selectedTheme: Theme | null;
  prompt: string;
  customOptions: CustomOptions;
  generationStatus: GenerationStatus;
  
  selectTheme(theme: Theme): void;
  generateSite(): Promise<void>;
  updatePrompt(prompt: string): void;
  subscribeToProgress(): void;
}
```

#### PreviewComponent
```typescript
interface PreviewComponent {
  siteBundle: SiteBundle;
  viewport: ViewportSize;
  previewUrl: string;
  
  loadPreview(bundleId: string): Promise<void>;
  changeViewport(size: ViewportSize): void;
  refreshPreview(): void;
}
```

### Backend Services

#### GeneratorService
```typescript
interface GeneratorService {
  generateSite(request: GenerationRequest): Promise<SiteBundle>;
  validateRequest(request: GenerationRequest): ValidationResult;
  orchestrateGeneration(request: GenerationRequest): Promise<void>;
  saveBundle(bundle: SiteBundle): Promise<string>;
}

interface GenerationRequest {
  userId: string;
  theme: 'geocities' | 'bbs' | 'neon';
  prompt: string;
  customOptions?: CustomOptions;
}

interface SiteBundle {
  id: string;
  html: string;
  css: string;
  javascript: string;
  assets: Asset[];
  metadata: Metadata;
}
```

#### AIGhostwriterService
```typescript
interface AIGhostwriterService {
  generateHTML(prompt: string, theme: Theme): Promise<string>;
  generateCSS(theme: Theme, options: CustomOptions): Promise<string>;
  generateJavaScript(theme: Theme): Promise<string>;
  generateContent(prompt: string, tone: string): Promise<Content>;
  applySteeringRules(code: string, rules: SteeringRules): string;
}
```

#### MCPService
```typescript
interface MCPService {
  convertToANSI(imageData: Buffer): Promise<string>;
  generateTTS(text: string, voice: string): Promise<string>;
  fetchVintageFont(fontName: string): Promise<Buffer>;
  callConnector(name: string, params: any): Promise<any>;
  handleTimeout(connectorName: string): Promise<any>;
  cacheResult(key: string, value: any, ttl: number): void;
}
```

#### DeploymentService
```typescript
interface DeploymentService {
  deploy(bundle: SiteBundle, provider: 'vercel' | 'netlify'): Promise<DeploymentResult>;
  uploadFiles(files: File[], provider: string): Promise<void>;
  configureSSL(domain: string): Promise<void>;
  rollback(deploymentId: string): Promise<void>;
  getDeploymentStatus(deploymentId: string): Promise<DeploymentStatus>;
}

interface DeploymentResult {
  url: string;
  deploymentId: string;
  sslStatus: string;
  timestamp: Date;
}
```

#### HookService
```typescript
interface HookService {
  registerHook(config: HookConfig): void;
  executeHook(hookName: string, context: HookContext): Promise<void>;
  generateThumbnails(imagePath: string): Promise<string[]>;
  convertToANSI(imagePath: string): Promise<string>;
  updateManifest(assets: Asset[]): Promise<void>;
  handleHookFailure(error: Error, hookName: string): void;
}

interface HookConfig {
  name: string;
  trigger: TriggerConfig;
  action: ActionConfig;
}
```

### Database Schema

#### Microsites Table
```sql
CREATE TABLE microsites (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  theme ENUM('geocities', 'bbs', 'neon') NOT NULL,
  prompt TEXT NOT NULL,
  status ENUM('generating', 'ready', 'deployed', 'failed') NOT NULL,
  bundle_path VARCHAR(512),
  preview_url VARCHAR(512),
  deployment_url VARCHAR(512),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_user_id (user_id),
  INDEX idx_created_at (created_at),
  INDEX idx_theme (theme),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

#### Users Table
```sql
CREATE TABLE users (
  id VARCHAR(36) PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  username VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_email (email)
);
```

#### Assets Table
```sql
CREATE TABLE assets (
  id VARCHAR(36) PRIMARY KEY,
  microsite_id VARCHAR(36) NOT NULL,
  file_path VARCHAR(512) NOT NULL,
  file_type VARCHAR(50) NOT NULL,
  file_size INT NOT NULL,
  checksum VARCHAR(64) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_microsite_id (microsite_id),
  FOREIGN KEY (microsite_id) REFERENCES microsites(id) ON DELETE CASCADE
);
```

#### Deployments Table
```sql
CREATE TABLE deployments (
  id VARCHAR(36) PRIMARY KEY,
  microsite_id VARCHAR(36) NOT NULL,
  provider ENUM('vercel', 'netlify') NOT NULL,
  deployment_url VARCHAR(512) NOT NULL,
  status ENUM('pending', 'success', 'failed', 'rolled_back') NOT NULL,
  deployed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_microsite_id (microsite_id),
  FOREIGN KEY (microsite_id) REFERENCES microsites(id) ON DELETE CASCADE
);
```

## Data Models

### TypeScript Interfaces

```typescript
interface Microsite {
  id: string;
  userId: string;
  theme: 'geocities' | 'bbs' | 'neon';
  prompt: string;
  status: 'generating' | 'ready' | 'deployed' | 'failed';
  bundlePath?: string;
  previewUrl?: string;
  deploymentUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface User {
  id: string;
  email: string;
  username: string;
  passwordHash: string;
  createdAt: Date;
}

interface Asset {
  id: string;
  micrositeId: string;
  filePath: string;
  fileType: string;
  fileSize: number;
  checksum: string;
  createdAt: Date;
}

interface Deployment {
  id: string;
  micrositeId: string;
  provider: 'vercel' | 'netlify';
  deploymentUrl: string;
  status: 'pending' | 'success' | 'failed' | 'rolled_back';
  deployedAt: Date;
}

interface Theme {
  id: string;
  name: string;
  description: string;
  previewImage: string;
  cssTemplate: string;
  htmlTemplate: string;
}

interface CustomOptions {
  primaryColor?: string;
  secondaryColor?: string;
  fontFamily?: string;
  includeAudio?: boolean;
  animationLevel?: 'none' | 'subtle' | 'full';
}

interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}

interface ValidationError {
  field: string;
  message: string;
  code: string;
}

interface GenerationStatus {
  stage: 'validating' | 'generating_html' | 'generating_css' | 'generating_assets' | 'testing' | 'complete';
  progress: number;
  message: string;
}

interface SteeringRules {
  voice: VoiceRules;
  structure: StructureRules;
}

interface VoiceRules {
  tone: string;
  sentenceLength: 'short' | 'medium' | 'long';
  vocabulary: string[];
}

interface StructureRules {
  cssApproach: 'utility-first' | 'semantic' | 'hybrid';
  fileOrganization: string;
  namingConvention: string;
  maxFileSize: number;
}
```

