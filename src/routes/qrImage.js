const QRImageService = require('../services/qrImageService');
const path = require('path');
const fs = require('fs').promises;

async function qrImageRoutes(fastify, options) {
  const qrImageService = new QRImageService();

  /**
   * GET /api/qr-image/:filename
   * Serve QR code image file
   */
  fastify.get('/api/qr-image/:filename', async (request, reply) => {
    try {
      const { filename } = request.params;
      
      // Validate filename format
      if (!filename.match(/^qris_.*\.png$/)) {
        reply.code(400).send({ success: false, error: 'Invalid filename format' });
        return;
      }

      const imageInfo = await qrImageService.getQRImageInfo(filename);
      
      if (!imageInfo) {
        reply.code(404).send({ success: false, error: 'QR image not found' });
        return;
      }

      // Read and serve the image file
      const imageBuffer = await fs.readFile(imageInfo.absolutePath);
      
      reply
        .type('image/png')
        .header('Content-Disposition', `inline; filename="${filename}"`)
        .send(imageBuffer);

    } catch (error) {
      console.error('Error serving QR image:', error);
      reply.code(500).send({ success: false, error: 'Failed to serve QR image' });
    }
  });

  /**
   * GET /api/qr-images
   * List all QR code images
   */
  fastify.get('/api/qr-images', async (request, reply) => {
    try {
      const { limit = 50, offset = 0 } = request.query;
      
      const allImages = await qrImageService.listQRImages();
      const startIndex = parseInt(offset);
      const endIndex = startIndex + parseInt(limit);
      const images = allImages.slice(startIndex, endIndex);
      
      const imageInfos = [];
      for (const filename of images) {
        const info = await qrImageService.getQRImageInfo(filename);
        if (info) {
          imageInfos.push({
            filename: info.filename,
            relativePath: info.relativePath,
            size: info.size,
            created: info.created,
            modified: info.modified,
            downloadUrl: `/api/qr-image/${filename}`
          });
        }
      }

      return {
        success: true,
        data: imageInfos,
        total: allImages.length,
        count: imageInfos.length,
        offset: startIndex,
        limit: parseInt(limit)
      };

    } catch (error) {
      console.error('Error listing QR images:', error);
      reply.code(500).send({ success: false, error: 'Failed to list QR images' });
    }
  });

  /**
   * DELETE /api/qr-image/:filename
   * Delete QR code image file
   */
  fastify.delete('/api/qr-image/:filename', async (request, reply) => {
    try {
      const { filename } = request.params;
      
      // Validate filename format
      if (!filename.match(/^qris_.*\.png$/)) {
        reply.code(400).send({ success: false, error: 'Invalid filename format' });
        return;
      }

      const success = await qrImageService.deleteQRImage(filename);
      
      if (success) {
        return {
          success: true,
          message: `QR image ${filename} deleted successfully`
        };
      } else {
        reply.code(404).send({ success: false, error: 'QR image not found or could not be deleted' });
      }

    } catch (error) {
      console.error('Error deleting QR image:', error);
      reply.code(500).send({ success: false, error: 'Failed to delete QR image' });
    }
  });

  /**
   * POST /api/qr-images/cleanup
   * Clean up old QR code images
   */
  fastify.post('/api/qr-images/cleanup', async (request, reply) => {
    try {
      const { days = 7 } = request.body || {};
      
      const deletedCount = await qrImageService.cleanupOldImages(days);
      
      return {
        success: true,
        message: `Cleaned up ${deletedCount} old QR images (older than ${days} days)`
      };

    } catch (error) {
      console.error('Error cleaning up QR images:', error);
      reply.code(500).send({ success: false, error: 'Failed to cleanup QR images' });
    }
  });

  /**
   * POST /api/generate-qr-image
   * Generate QR code image from payload (standalone)
   */
  fastify.post('/api/generate-qr-image', async (request, reply) => {
    try {
      const { payload, transactionId, width = 300 } = request.body;
      
      if (!payload) {
        reply.code(400).send({ success: false, error: 'Payload is required' });
        return;
      }
      
      if (!transactionId) {
        reply.code(400).send({ success: false, error: 'Transaction ID is required' });
        return;
      }

      const imageResult = await qrImageService.generateQRImage(
        payload, 
        transactionId, 
        { width }
      );
      
      return {
        success: true,
        data: {
          filename: imageResult.filename,
          filePath: imageResult.relativePath,
          absolutePath: imageResult.absolutePath,
          size: imageResult.size,
          format: imageResult.format,
          downloadUrl: `/api/qr-image/${imageResult.filename}`
        }
      };

    } catch (error) {
      console.error('Error generating QR image:', error);
      reply.code(500).send({ success: false, error: error.message || 'Failed to generate QR image' });
    }
  });

  /**
   * POST /api/generate-qr-dataurl
   * Generate QR code as base64 data URL
   */
  fastify.post('/api/generate-qr-dataurl', async (request, reply) => {
    try {
      const { payload, width = 300 } = request.body;
      
      if (!payload) {
        reply.code(400).send({ success: false, error: 'Payload is required' });
        return;
      }

      const dataURL = await qrImageService.generateQRDataURL(payload, { width });
      
      return {
        success: true,
        data: {
          dataURL,
          format: 'png',
          width
        }
      };

    } catch (error) {
      console.error('Error generating QR data URL:', error);
      reply.code(500).send({ success: false, error: error.message || 'Failed to generate QR data URL' });
    }
  });
}

module.exports = qrImageRoutes;