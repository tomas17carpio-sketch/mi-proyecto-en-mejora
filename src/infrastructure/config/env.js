/**
 * Archivo de configuración principal
 * Carga variables de entorno y exporta configuraciones
 */

require('dotenv').config();

// Validación de variables requeridas
const requiredEnvVars = ['NODE_ENV'];
const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);

if (missingEnvVars.length > 0) {
  console.error('❌ FATAL: Missing required environment variables:', missingEnvVars);
  console.error('Please check your .env file and environment configuration.');
  process.exit(1);
}

// Configuración por entorno
const config = {
  environment: process.env.NODE_ENV || 'development',
  
  server: {
    port: parseInt(process.env.PORT) || 3000,
    host: process.env.HOST || 'localhost',
    cors: {
      allowedOrigins: process.env.CORS_ALLOWED_ORIGINS 
        ? process.env.CORS_ALLOWED_ORIGINS.split(',') 
        : ['http://localhost:5173', 'http://localhost:3000', 'http://localhost:3001']
    }
  },
  
  database: {
    url: process.env.DATABASE_URL || 'mongodb://localhost:27017/rifas',
    options: {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    }
  },
  
  jwt: {
    secret: process.env.JWT_SECRET || 'default_secret',
    expiresIn: process.env.JWT_EXPIRES_IN || '24h'
  },
  
  cors: {
    allowedOrigins: process.env.CORS_ALLOWED_ORIGINS 
      ? process.env.CORS_ALLOWED_ORIGINS.split(',') 
      : ['http://localhost:5173', 'http://localhost:3000', 'http://localhost:3001']
  },
  
  email: {
    provider: process.env.EMAIL_PROVIDER || 'nodemailer',
    apiKey: process.env.SENDGRID_API_KEY
  },
  
  ai: {
    provider: process.env.AI_PROVIDER || 'openai',
    apiKey: process.env.OPENAI_API_KEY
  },
  
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    format: process.env.LOG_FORMAT || 'json',
    file: process.env.LOG_FILE || 'logs/app.log'
  }
};

module.exports = config;