const StorageAdapter = require('../storageAdapter');
const logger = require('../../../../shared/utils/logger');

class S3StorageProvider extends StorageAdapter {
  async upload(file, destination) {
    logger.info(`S3: Simulating upload of ${destination}`);
    // TODO: Implementar lógica de S3
    return `https://fake-s3-url.com/${destination}`;
  }
  async delete(fileKey) {
    logger.info(`S3: Simulating deletion of ${fileKey}`);
    // TODO: Implementar lógica de S3
    return true;
  }
  async getSignedUrl(fileKey, expiresIn) {
    logger.info(`S3: Simulating signed URL for ${fileKey}`);
    // TODO: Implementar lógica de S3
    return `https://fake-signed-url.com/${fileKey}`;
  }
}

module.exports = S3StorageProvider;