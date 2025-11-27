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

export interface GenerationStatus {
  stage: 'validating' | 'generating_html' | 'generating_css' | 'generating_assets' | 'testing' | 'complete';
  progress: number;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}

export interface ValidationError {
  field: string;
  message: string;
  code: string;
}

export interface DeploymentResult {
  url: string;
  deploymentId: string;
  sslStatus: string;
  timestamp: Date;
}

export interface User {
  id: string;
  email: string;
  username: string;
  createdAt: Date;
}
