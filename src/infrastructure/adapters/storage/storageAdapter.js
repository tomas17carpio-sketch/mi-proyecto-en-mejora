class StorageAdapter {
  async upload(file, destination) {
    throw new Error('upload method must be implemented');
  }
  async delete(fileKey) {
    throw new Error('delete method must be implemented');
  }
  async getSignedUrl(fileKey, expiresIn) {
    throw new Error('getSignedUrl method must be implemented');
  }
}

module.exports = StorageAdapter;