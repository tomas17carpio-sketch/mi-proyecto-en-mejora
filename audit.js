const fs = require('fs');
const path = require('path');

const SRC_DIR = path.join(__dirname, 'src');
const PACKAGE_JSON_PATH = path.join(__dirname, 'package.json');

// Lee el package.json para obtener las dependencias instaladas
let installedDependencies = {};
try {
  const packageJson = JSON.parse(fs.readFileSync(PACKAGE_JSON_PATH, 'utf8'));
  installedDependencies = { ...packageJson.dependencies, ...packageJson.devDependencies };
} catch (err) {
  console.error('Error: No se pudo leer el package.json');
  process.exit(1);
}

const missingFiles = new Set();
const missingDependencies = new Set();
const scannedFiles = new Set();

// Función para escanear un archivo en busca de requires
function scanFile(filePath) {
  if (scannedFiles.has(filePath)) return;
  scannedFiles.add(filePath);

  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const fileDir = path.dirname(filePath);

    // Regex para encontrar require('...') o require("...")
    const requireRegex = /require\(['"]([^'"]+)['"]\)/g;
    let match;

    while ((match = requireRegex.exec(content)) !== null) {
      const requiredPath = match[1];
      
      // Ignorar requires dinámicos o de módulos nativos de Node
      if (requiredPath.startsWith('./') || requiredPath.startsWith('../')) {
        // Es una ruta relativa a un archivo
        const absolutePath = path.resolve(fileDir, requiredPath);
        
        // Comprobar si es un archivo .js, .json o una carpeta con index.js
        const possiblePaths = [
          `${absolutePath}.js`,
          `${absolutePath}.json`,
          path.join(absolutePath, 'index.js'),
        ];

        if (!possiblePaths.some(p => fs.existsSync(p))) {
          missingFiles.add(`Archivo faltante requerido por ${path.relative(__dirname, filePath)}:\n  -> ${requiredPath}`);
        }
      } else {
        // Es un paquete de node_modules
        if (!installedDependencies[requiredPath]) {
          missingDependencies.add(`Dependencia faltante requerida por ${path.relative(__dirname, filePath)}:\n  -> ${requiredPath}`);
        }
      }
    }
  } catch (err) {
    console.error(`No se pudo leer el archivo: ${filePath}`);
  }
}

// Función para recorrer directorios recursivamente
function walkDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat.isDirectory()) {
      walkDir(filePath);
    } else if (file.endsWith('.js')) {
      scanFile(filePath);
    }
  }
}

// --- Inicio de la auditoría ---
console.log('🔍 Iniciando auditoría de la carpeta src...\n');

if (!fs.existsSync(SRC_DIR)) {
  console.error('Error: La carpeta "src" no fue encontrada.');
  process.exit(1);
}

walkDir(SRC_DIR);

console.log('--- Informe de Auditoría ---\n');

if (missingFiles.size === 0 && missingDependencies.size === 0) {
  console.log('✅ ¡Felicidades! No se encontraron archivos ni dependencias faltantes.');
} else {
  if (missingDependencies.size > 0) {
    console.log('❌ Dependencias faltantes (instalar con npm install <...>):\n');
    for (const dep of missingDependencies) {
      console.log(dep);
    }
    console.log(''); // Línea en blanco
  }

  if (missingFiles.size > 0) {
    console.log('📁 Archivos faltantes (necesitas crearlos):\n');
    for (const file of missingFiles) {
      console.log(file);
    }
  }
}

console.log('--- Auditoría finalizada ---');