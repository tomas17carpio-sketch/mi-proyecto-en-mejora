const fs = require('fs').promises;
const path = require('path');
const StorageAdapter = require('../storageAdapter');
const logger = require('../../../../shared/utils/logger');

class LocalStorageProvider extends StorageAdapter {
  constructor() {
    super();
    this.basePath = process.env.UPLOAD_PATH || './uploads';
    fs.mkdir(this.basePath, { recursive: true });
  }

  async upload(file, destination) {
    const filePath = path.join(this.basePath, destination);
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, file.buffer);
    logger.info(`Local: File saved to ${filePath}`);
    return `/${destination}`;
  }
  async delete(fileKey) {
    const filePath = path.join(this.basePath, fileKey);
    await fs.unlink(filePath);
    logger.info(`Local: File deleted from ${filePath}`);
    return true;
  }
  async getSignedUrl(fileKey) {
    return `/${fileKey}`;
  }
}

module.exports = LocalStorageProvider;