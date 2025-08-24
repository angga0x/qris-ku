const QrisService = require('../services/qrisService');
const { schemas, validateInput } = require('../schemas/validation');

async function qrisRoutes(fastify, options) {
  /**
   * POST /api/generate-qris
   * Body: { nominal: number }
   */
  fastify.post('/api/generate-qris', async (request, reply) => {
    try {
      const validatedData = validateInput(schemas.generateQris, request.body);
      const { nominal, generateImage = true, imageWidth = 300, expiryMinutes } = validatedData;

      // Generate QRIS with optional image generation and custom expiry
      const qrisData = await QrisService.generateQris(
        nominal,
        false, // showQR in terminal
        generateImage, // generate image file
        { width: imageWidth }, // image options
        expiryMinutes // custom expiry time
      );

      const createdAt = new Date().toISOString();
      
      return new Promise((resolve, reject) => {
        fastify.db.run(
          `INSERT INTO transactions (transactionId, nominal, fee, uniqueCents, finalAmount, payload, status, createdAt) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            qrisData.transactionId,
            qrisData.nominal,
            qrisData.fee ?? 0,
            qrisData.uniqueCents ?? 0,
            qrisData.finalAmount ?? qrisData.nominal,
            typeof qrisData.payload === 'string' ? qrisData.payload : JSON.stringify(qrisData.payload),
            'pending',
            createdAt
          ],
          function (err) {
            if (err) {
              console.error('Error saving transaction to database:', err.message);
              reply.code(500).send({ success: false, error: 'Gagal menyimpan transaksi' });
              reject(err);
              return;
            }

            const response = {
              success: true,
              data: {
                transactionId: qrisData.transactionId,
                nominal: qrisData.nominal,
                fee: qrisData.fee ?? 0,
                finalAmount: qrisData.finalAmount ?? qrisData.nominal,
                payload: qrisData.payload,
                expiresAt: qrisData.expiresAt,
                expiryMinutes: qrisData.expiryMinutes,
                qrImage: qrisData.qrImage || null
              }
            };
            resolve(response);
          }
        );
      });
    } catch (error) {
      console.error('Error generating QRIS:', error);
      reply.code(400).send({ success: false, error: error.message || 'Gagal membuat QRIS' });
    }
  });
}

module.exports = qrisRoutes;