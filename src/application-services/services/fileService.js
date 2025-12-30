/**
 * Servicio de aplicación: FileService
 * Implementa la lógica de negocio para el manejo de archivos
 */

const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const config = require('../../infrastructure/config/env');
const { ValidationError } = require('../../shared/errors/ValidationError');
const logger = require('../../shared/utils/logger');

class FileService {
  constructor() {
    this.uploadPath = config.upload.path;
    this.maxFileSize = config.upload.maxFileSize;
    
    // Asegurar que el directorio de uploads exista
    this.ensureUploadDirectory();
  }
  
  /**
   * Guarda un archivo subido
   * @param {Object} file - Archivo subido
   * @param {string} subdirectory - Subdirectorio opcional
   * @returns {Object} Información del archivo guardado
   */
  async saveFile(file, subdirectory = '') {
    // Validar archivo
    this.validateFile(file);
    
    // Generar nombre de archivo único
    const fileExtension = path.extname(file.originalname);
    const fileName = `${uuidv4()}${fileExtension}`;
    
    // Crear ruta completa
    const relativePath = subdirectory ? `${subdirectory}/${fileName}` : fileName;
    const fullPath = path.join(this.uploadPath, relativePath);
    
    // Crear directorio si no existe
    const directory = path.dirname(fullPath);
    if (!fs.existsSync(directory)) {
      fs.mkdirSync(directory, { recursive: true });
    }
    
    // Mover archivo
    await this.moveFile(file.path, fullPath);
    
    // Devolver información del archivo
    return {
      originalName: file.originalname,
      fileName,
      path: relativePath,
      fullPath,
      size: file.size,
      mimeType: file.mimetype
    };
  }
  
  /**
   * Elimina un archivo
   * @param {string} filePath - Ruta del archivo
   */
  async deleteFile(filePath) {
    const fullPath = path.join(this.uploadPath, filePath);
    
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
      logger.info(`Archivo eliminado: ${fullPath}`);
    }
  }
  
  /**
   * Obtiene un archivo
   * @param {string} filePath - Ruta del archivo
   * @returns {Buffer} Contenido del archivo
   */
  async getFile(filePath) {
    const fullPath = path.join(this.uploadPath, filePath);
    
    if (!fs.existsSync(fullPath)) {
      throw new ValidationError('Archivo no encontrado');
    }
    
    return fs.readFileSync(fullPath);
  }
  
  /**
   * Valida un archivo
   * @param {Object} file - Archivo a validar
   * @private
   */
  validateFile(file) {
    if (!file) {
      throw new ValidationError('No se proporcionó ningún archivo');
    }
    
    if (file.size > this.maxFileSize) {
      throw new ValidationError(`El archivo excede el tamaño máximo permitido de ${this.maxFileSize} bytes`);
    }
    
    // Validar tipo de archivo (ejemplo)
    const allowedMimeTypes = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'application/pdf',
      'text/plain'
    ];
    
    if (!allowedMimeTypes.includes(file.mimetype)) {
      throw new ValidationError('Tipo de archivo no permitido');
    }
  }
  
  /**
   * Mueve un archivo de una ubicación a otra
   * @param {string} sourcePath - Ruta de origen
   * @param {string} destinationPath - Ruta de destino
   * @private
   */
  async moveFile(sourcePath, destinationPath) {
    return new Promise((resolve, reject) => {
      const readStream = fs.createReadStream(sourcePath);
      const writeStream = fs.createWriteStream(destinationPath);
      
      readStream.on('error', (error) => {
        reject(error);
      });
      
      writeStream.on('error', (error) => {
        reject(error);
      });
      
      writeStream.on('finish', () => {
        fs.unlinkSync(sourcePath); // Eliminar archivo temporal
        resolve();
      });
      
      readStream.pipe(writeStream);
    });
  }
  
  /**
   * Asegura que el directorio de uploads exista
   * @private
   */
  ensureUploadDirectory() {
    if (!fs.existsSync(this.uploadPath)) {
      fs.mkdirSync(this.uploadPath, { recursive: true });
      logger.info(`Directorio de uploads creado: ${this.uploadPath}`);
    }
  }
}

module.exports = { FileService };