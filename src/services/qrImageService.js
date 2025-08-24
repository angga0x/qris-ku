const QRCode = require('qrcode');
const fs = require('fs').promises;
const path = require('path');

class QRImageService {
  constructor() {
    this.qrFolder = path.join(process.cwd(), 'QR');
    this.ensureQRFolderExists();
  }

  /**
   * Ensure QR folder exists
   */
  async ensureQRFolderExists() {
    try {
      await fs.access(this.qrFolder);
    } catch (error) {
      // Folder doesn't exist, create it
      await fs.mkdir(this.qrFolder, { recursive: true });
      console.log('QR folder created');
    }
  }

  /**
   * Generate QR code image from payload
   * @param {string} payload - QRIS payload string
   * @param {string} transactionId - Transaction ID for filename
   * @param {Object} options - QR code generation options
   * @returns {Promise<Object>} - Object containing file paths and info
   */
  async generateQRImage(payload, transactionId, options = {}) {
    try {
      await this.ensureQRFolderExists();

      // Default options for QR code generation
      const qrOptions = {
        type: 'png',
        quality: 0.92,
        margin: 1,
        color: {
          dark: '#000000',  // Black dots
          light: '#FFFFFF'  // White background
        },
        width: options.width || 300,
        ...options
      };

      // Generate filename with timestamp
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const filename = `qris_${transactionId}_${timestamp}.png`;
      const filePath = path.join(this.qrFolder, filename);
      const relativePath = `QR/${filename}`;

      // Generate QR code and save to file
      await QRCode.toFile(filePath, payload, qrOptions);

      console.log(`QR code image generated: ${filename}`);

      return {
        success: true,
        filename,
        filePath,
        relativePath,
        absolutePath: path.resolve(filePath),
        size: qrOptions.width,
        format: 'png'
      };

    } catch (error) {
      console.error('Error generating QR code image:', error);
      throw new Error(`Failed to generate QR code image: ${error.message}`);
    }
  }

  /**
   * Generate QR code as base64 data URL
   * @param {string} payload - QRIS payload string
   * @param {Object} options - QR code generation options
   * @returns {Promise<string>} - Base64 data URL
   */
  async generateQRDataURL(payload, options = {}) {
    try {
      const qrOptions = {
        type: 'png',
        quality: 0.92,
        margin: 1,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        },
        width: options.width || 300,
        ...options
      };

      const dataURL = await QRCode.toDataURL(payload, qrOptions);
      return dataURL;

    } catch (error) {
      console.error('Error generating QR code data URL:', error);
      throw new Error(`Failed to generate QR code data URL: ${error.message}`);
    }
  }

  /**
   * Generate QR code as buffer
   * @param {string} payload - QRIS payload string
   * @param {Object} options - QR code generation options
   * @returns {Promise<Buffer>} - Image buffer
   */
  async generateQRBuffer(payload, options = {}) {
    try {
      const qrOptions = {
        type: 'png',
        quality: 0.92,
        margin: 1,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        },
        width: options.width || 300,
        ...options
      };

      const buffer = await QRCode.toBuffer(payload, qrOptions);
      return buffer;

    } catch (error) {
      console.error('Error generating QR code buffer:', error);
      throw new Error(`Failed to generate QR code buffer: ${error.message}`);
    }
  }

  /**
   * Delete QR code image file
   * @param {string} filename - Filename to delete
   * @returns {Promise<boolean>} - Success status
   */
  async deleteQRImage(filename) {
    try {
      const filePath = path.join(this.qrFolder, filename);
      await fs.unlink(filePath);
      console.log(`QR code image deleted: ${filename}`);
      return true;
    } catch (error) {
      console.error('Error deleting QR code image:', error);
      return false;
    }
  }

  /**
   * List all QR code images in the folder
   * @returns {Promise<Array>} - Array of filenames
   */
  async listQRImages() {
    try {
      await this.ensureQRFolderExists();
      const files = await fs.readdir(this.qrFolder);
      return files.filter(file => file.endsWith('.png') && file.startsWith('qris_'));
    } catch (error) {
      console.error('Error listing QR code images:', error);
      return [];
    }
  }

  /**
   * Clean up old QR code images (older than specified days)
   * @param {number} days - Number of days to keep files
   * @returns {Promise<number>} - Number of files deleted
   */
  async cleanupOldImages(days = 7) {
    try {
      const files = await this.listQRImages();
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - days);
      
      let deletedCount = 0;
      
      for (const filename of files) {
        const filePath = path.join(this.qrFolder, filename);
        const stats = await fs.stat(filePath);
        
        if (stats.mtime < cutoffDate) {
          await fs.unlink(filePath);
          deletedCount++;
          console.log(`Deleted old QR image: ${filename}`);
        }
      }
      
      return deletedCount;
    } catch (error) {
      console.error('Error cleaning up old QR images:', error);
      return 0;
    }
  }

  /**
   * Get file info for a QR image
   * @param {string} filename - Filename to get info for
   * @returns {Promise<Object|null>} - File info or null if not found
   */
  async getQRImageInfo(filename) {
    try {
      const filePath = path.join(this.qrFolder, filename);
      const stats = await fs.stat(filePath);
      
      return {
        filename,
        filePath,
        relativePath: `QR/${filename}`,
        absolutePath: path.resolve(filePath),
        size: stats.size,
        created: stats.birthtime,
        modified: stats.mtime
      };
    } catch (error) {
      console.error('Error getting QR image info:', error);
      return null;
    }
  }
}

module.exports = QRImageService;