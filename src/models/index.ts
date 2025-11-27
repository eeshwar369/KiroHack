export interface Microsite {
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

export interface User {
  id: string;
  email: string;
  username: string;
  passwordHash: string;
  createdAt: Date;
}

export interface Asset {
  id: string;
  micrositeId: string;
  filePath: string;
  fileType: string;
  fileSize: number;
  checksum: string;
  createdAt: Date;
}

export interface Deployment {
  id: string;
  micrositeId: string;
  provider: 'vercel' | 'netlify';
  deploymentUrl: string;
  status: 'pending' | 'success' | 'failed' | 'rolled_back';
  deployedAt: Date;
}

export interface Theme {
  id: string;
  name: string;
  description: string;
  previewImage: string;
  cssTemplate: string;
  htmlTemplate: string;
}

export interface CustomOptions {
  primaryColor?: string;
  secondaryColor?: string;
  fontFamily?: string;
  includeAudio?: boolean;
  animationLevel?: 'none' | 'subtle' | 'full';
}

export interface GenerationRequest {
  userId: string;
  theme: 'geocities' | 'bbs' | 'neon';
  prompt: string;
  customOptions?: CustomOptions;
}

export interface SiteBundle {
  id: string;
  html: string;
  css: string;
  javascript: string;
  assets: Asset[];
  metadata: Metadata;
}

export interface Metadata {
  title: string;
  description: string;
  author: string;
  createdAt: Date;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}

export interface ValidationError {
  field: string;
  message: string;
  code: string;
  lineNumber?: number;
}

export interface GenerationStatus {
  stage: 'validating' | 'generating_html' | 'generating_css' | 'generating_assets' | 'testing' | 'complete';
  progress: number;
  message: string;
}

export interface SteeringRules {
  voice: VoiceRules;
  structure: StructureRules;
}

export interface VoiceRules {
  tone: string;
  sentenceLength: 'short' | 'medium' | 'long';
  vocabulary: string[];
}

export interface StructureRules {
  cssApproach: 'utility-first' | 'semantic' | 'hybrid';
  fileOrganization: string;
  namingConvention: string;
  maxFileSize: number;
}

export interface DeploymentResult {
  url: string;
  deploymentId: string;
  sslStatus: string;
  timestamp: Date;
}

export interface HookConfig {
  name: string;
  trigger: TriggerConfig;
  action: ActionConfig;
}

export interface TriggerConfig {
  event: string;
  paths?: string[];
}

export interface ActionConfig {
  run: string;
  description: string;
}

export interface HookContext {
  filePath?: string;
  event: string;
  timestamp: Date;
}
