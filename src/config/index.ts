import dotenv from 'dotenv';

dotenv.config();

export const config = {
  server: {
    port: parseInt(process.env.PORT || '3000'),
    env: process.env.NODE_ENV || 'development'
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'change_this_secret_in_production',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  },
  storage: {
    path: process.env.STORAGE_PATH || './storage',
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE || '10485760')
  },
  mcp: {
    ansiConverterUrl: process.env.MCP_ANSI_CONVERTER_URL || 'http://localhost:4001/convert',
    ttsServiceUrl: process.env.MCP_TTS_SERVICE_URL || 'http://localhost:4002/tts',
    fontServiceUrl: process.env.MCP_FONT_SERVICE_URL || 'http://localhost:4003/fonts',
    timeout: parseInt(process.env.MCP_TIMEOUT || '10000'),
    retryAttempts: parseInt(process.env.MCP_RETRY_ATTEMPTS || '3')
  },
  deployment: {
    vercelToken: process.env.VERCEL_API_TOKEN || '',
    netlifyToken: process.env.NETLIFY_API_TOKEN || ''
  },
  generation: {
    timeout: parseInt(process.env.GENERATION_TIMEOUT || '30000'),
    maxConcurrentHooks: parseInt(process.env.MAX_CONCURRENT_HOOKS || '5')
  },
  cache: {
    ttl: parseInt(process.env.CACHE_TTL || '86400')
  }
};
