/**
 * Script para explorar tu proyecto y corregir rutas automáticamente
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = __dirname;

// --- FUNCIÓN PARA RECORRER TODO EL PROYECTO ---
function exploreProject() {
  const files = [];
  
  function walk(dir) {
    const items = fs.readdirSync(dir);
    for (const item of items) {
      const fullPath = path.join(dir, item);
      const stat = fs.statSync(fullPath);
      
      if (stat.isDirectory()) {
        walk(fullPath);
      } else if (fullPath.endsWith('.js')) {
        files.push(fullPath);
      }
    }
  }
  
  walk(path.join(ROOT_DIR, 'src'));
  return files;
}

// --- MAPEO DE RUTAS CORRECTAS ---
const rutaCorrectas = {
  // Configuración
  '../../../config': '../../../infrastructure/config/env.js',
  '../../config': '../../infrastructure/config/env.js',
  '../config': '../infrastructure/config/env.js',
  './config/env': './infrastructure/config/env.js',
  
  // Logger
  '../../../shared/utils/logger': '../../../shared/utils/logger.js',
  '../../shared/utils/logger': '../../shared/utils/logger.js',
  '../shared/utils/logger': '../shared/utils/logger.js',
  
  // Middlewares
  '../../../middleware/security/auth': '../../../infrastructure/middleware/security/auth.js',
  '../../middleware/security/auth': '../../infrastructure/middleware/security/auth.js',
  '../middleware/security/auth': '../infrastructure/middleware/security/auth.js',
  
  '../../../middleware/global/validation': '../../../infrastructure/middleware/global/validation.js',
  '../../middleware/global/validation': '../../infrastructure/middleware/global/validation.js',
  '../middleware/global/validation': '../infrastructure/middleware/global/validation.js',
  
  // Rutas de API
  './authRoutes': './v1/authRoutes.js',
  './raffleRoutes': './v1/raffleRoutes.js',
  './ticketRoutes': './v1/ticketRoutes.js',
  './paymentRoutes': './v1/paymentRoutes.js',
  './adminRoutes': './v1/adminRoutes.js',
  './aiRoutes': './v1/aiRoutes.js',
  
  // Controllers
  '../../../controllers/authController': '../../../application/controllers/authController.js',
  '../../controllers/authController': '../../application/controllers/authController.js',
  '../controllers/authController': '../application/controllers/authController.js',
  
  '../../../services/authService': '../../../application-services/services/authService.js',
  '../../services/authService': '../../application-services/services/authService.js',
  '../services/authService': '../application-services/services/authService.js',
  
  // Repositories
  '../../../repositories/userRepository': '../../../application-services/repositories/userRepository.js',
  '../../repositories/userRepository': '../../application-services/repositories/userRepository.js',
  '../repositories/userRepository': '../application-services/repositories/userRepository.js',
  
  // Domain
  '../../../domain/shared/Entity': '../../../domain/shared/Entity.js',
  '../../domain/shared/Entity': '../../domain/shared/Entity.js',
  '../domain/shared/Entity': '../domain/shared/Entity.js',
  
  '../../../domain/shared/DomainEvent': '../../../domain/shared/DomainEvent.js',
  '../../domain/shared/DomainEvent': '../../domain/shared/DomainEvent.js',
  '../domain/shared/DomainEvent': '../domain/shared/DomainEvent.js',
  
  // Persistence Models
  '../../../persistence/models/UserModel': '../../../infrastructure/persistence/models/UserModel.js',
  '../../persistence/models/UserModel': '../../infrastructure/persistence/models/UserModel.js',
  '../persistence/models/UserModel': '../infrastructure/persistence/models/UserModel.js',
  
  // Events
  '../../../events/handlers/RaffleDrawnEvent': '../../../application-services/events/handlers/RaffleDrawnEvent.js',
  '../../events/handlers/RaffleDrawnEvent': '../../application-services/events/handlers/RaffleDrawnEvent.js',
  '../events/handlers/RaffleDrawnEvent': '../application-services/events/handlers/RaffleDrawnEvent.js',
};

// --- FUNCIÓN PARA CORREGIR RUTAS EN UN ARCHIVO ---
function corregirRutasEnArchivo(filePath) {
  try {
    let content = fs.readFileSync(filePath, 'utf8');
    let modified = false;
    
    // Buscar y reemplazar rutas de importación
    content = content.replace(/(['"])([^'"]+\.js?)(['"])/g, (match, quote, importPath, endQuote) => {
      let newPath = importPath;
      
      // Verificar si la ruta necesita corrección
      for (const [rutaAntigua, rutaNueva] of Object.entries(rutaCorrectas)) {
        if (newPath.includes(rutaAntigua)) {
          newPath = newPath.replace(rutaAntigua, rutaNueva);
          modified = true;
          console.log(`  [CORREGIDO] ${path.relative(ROOT_DIR, filePath)}: '${importPath}' -> '${newPath}'`);
          break;
        }
      }
      
      return quote + newPath + endQuote;
    });
    
    if (modified) {
      fs.writeFileSync(filePath, content, 'utf8');
    }
    
    return modified;
  } catch (error) {
    console.error(`Error procesando ${filePath}:`, error.message);
    return false;
  }
}

// --- EJECUCIÓN ---
console.log('🔍 Explorando tu proyecto...\n');

const archivos = exploreProject();
console.log(`📦 Encontrados ${archivos.length} archivos .js\n`);

let archivosCorregidos = 0;
for (const archivo of archivos) {
  if (corregirRutasEnArchivo(archivo)) {
    archivosCorregidos++;
  }
}

console.log(`\n✅ Corrección completada:`);
console.log(`   - Total archivos explorados: ${archivos.length}`);
console.log(`   - Archivos con correcciones: ${archivosCorregidos}`);
console.log(`\n💡 Ahora intenta arrancar tu proyecto con: npm run dev`);