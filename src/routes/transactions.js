const { schemas, validateInput } = require('../schemas/validation');
const ExternalApiService = require('../services/externalApiService');
const QrisExpiryService = require('../services/qrisExpiryService');

async function transactionRoutes(fastify, options) {
  // Initialize External API Service
  const externalApiService = new ExternalApiService();
  const qrisExpiryService = new QrisExpiryService(fastify.db);

  /**
   * GET /api/check-transaction/:transactionId
   */
  fastify.get('/api/check-transaction/:transactionId', async (request, reply) => {
    try {
      const { transactionId } = request.params;

      // Get transaction from database
      const transaction = await new Promise((resolve, reject) => {
        fastify.db.get('SELECT * FROM transactions WHERE transactionId = ?', [transactionId], (err, row) => {
          if (err) reject(err);
          else resolve(row);
        });
      });

      if (!transaction) {
        reply.code(404).send({ success: false, error: 'Transaksi tidak ditemukan' });
        return;
      }

      // Check if transaction is expired
      const expiryCheck = await qrisExpiryService.checkTransactionExpiry(transactionId);
      if (expiryCheck.expired) {
        reply.code(400).send({
          success: false,
          error: 'Transaksi telah kedaluwarsa',
          expiryInfo: expiryCheck
        });
        return;
      }

      // Check payment status from external API
      const paymentStatus = await externalApiService.checkTransactionStatus(transactionId);
      const lastChecked = new Date().toISOString();

      // Update transaction status
      await new Promise((resolve, reject) => {
        fastify.db.run(
          `UPDATE transactions SET
             status = ?,
             lastChecked = ?,
             gatewayReference = ?,
             issuerName = ?,
             customerName = ?
           WHERE transactionId = ?`,
          [
            paymentStatus.status,
            lastChecked,
            paymentStatus.rrn ?? null,
            paymentStatus.issuerName ?? null,
            paymentStatus.customerName ?? null,
            transactionId
          ],
          function (err) {
            if (err) reject(err);
            else resolve();
          }
        );
      });

      return {
        success: true,
        data: {
          transactionId,
          status: paymentStatus.status,
          nominal: transaction.nominal,
          finalAmount: transaction.finalAmount,
          lastChecked,
          rrn: paymentStatus.rrn ?? null,
          issuerName: paymentStatus.issuerName ?? null,
          customerName: paymentStatus.customerName ?? null
        }
      };

    } catch (error) {
      console.error('Error checking transaction:', error);
      reply.code(500).send({ success: false, error: 'Gagal mengecek status transaksi' });
    }
  });

  /**
   * POST /api/create-transaction
   * Body: { transactionId: string, amount: number }
   */
  fastify.post('/api/create-transaction', async (request, reply) => {
    try {
      const validatedData = validateInput(schemas.createTransaction, request.body);
      const { transactionId, amount } = validatedData;

      // Get transaction from database
      const transaction = await new Promise((resolve, reject) => {
        fastify.db.get('SELECT * FROM transactions WHERE transactionId = ?', [transactionId], (err, row) => {
          if (err) reject(err);
          else resolve(row);
        });
      });

      if (!transaction) {
        reply.code(404).send({ success: false, error: 'Transaksi tidak ditemukan' });
        return;
      }

      // Check if transaction is expired
      const expiryCheck = await qrisExpiryService.checkTransactionExpiry(transactionId);
      if (expiryCheck.expired) {
        reply.code(400).send({
          success: false,
          error: 'Transaksi telah kedaluwarsa',
          expiryInfo: expiryCheck
        });
        return;
      }

      const reference = `REF-${Date.now()}`;
      const createdAt = new Date().toISOString();

      // Update transaction with reference
      await new Promise((resolve, reject) => {
        fastify.db.run(
          `UPDATE transactions SET
             reference = ?,
             status = ?
           WHERE transactionId = ?`,
          [reference, 'pending', transactionId],
          function (err) {
            if (err) reject(err);
            else resolve();
          }
        );
      });

      return {
        success: true,
        data: {
          transactionId,
          reference,
          status: 'pending',
          createdAt
        }
      };

    } catch (error) {
      console.error('Error creating transaction:', error);
      reply.code(400).send({ success: false, error: error.message || 'Gagal membuat transaksi' });
    }
  });

  /**
   * GET /api/transactions
   * (Demo) Ambil semua transaksi lokal
   */
  fastify.get('/api/transactions', async (request, reply) => {
    return new Promise((resolve, reject) => {
      fastify.db.all('SELECT * FROM transactions', [], (err, rows) => {
        if (err) {
          console.error('Error querying transactions:', err.message);
          reply.code(500).send({ success: false, error: 'Gagal mendapatkan data transaksi' });
          reject(err);
          return;
        }

        // Jika ingin objek keyed-by-ID:
        const data = Object.fromEntries(rows.map(r => [r.transactionId, r]));

        resolve({ success: true, data });
      });
    });
  });

  /**
   * GET /api/external-transactions
   * Query: dateStart, dateEnd, nominal, customer, issuerName, status, offset
   */
  fastify.get('/api/external-transactions', async (request, reply) => {
    try {
      const {
        dateStart,
        dateEnd,
        nominal,
        customer,
        issuerName,
        status,
        offset
      } = request.query;

      const options = {};
      if (dateStart) options.dateStart = dateStart;
      if (dateEnd) options.dateEnd = dateEnd;
      if (nominal) options.nominal = Number(nominal);
      if (customer) options.customer = customer;
      if (issuerName) options.issuerName = issuerName;
      if (status) options.status = status;
      if (offset) options.offset = Number(offset);

      const result = await externalApiService.getTransactions(options);

      return {
        success: true,
        data: result?.data || [],
        count: result?.count_data ?? '0',
        source: 'intercept_provider'
      };
    } catch (error) {
      console.error('Error getting external transactions:', error);
      reply.code(502).send({
        success: false,
        error: 'Gagal mendapatkan riwayat transaksi dari provider eksternal'
      });
    }
  });

  /**
   * GET /api/find-transaction/:invoiceId
   */
  fastify.get('/api/find-transaction/:invoiceId', async (request, reply) => {
    try {
      const { invoiceId } = request.params;
      const transaction = await externalApiService.findTransactionByInvoiceId(invoiceId);

      if (!transaction) {
        reply.code(404).send({ success: false, error: 'Transaksi tidak ditemukan' });
        return;
      }

      return {
        success: true,
        data: transaction,
        source: 'intercept_provider'
      };
    } catch (error) {
      console.error('Error finding transaction by invoice ID:', error);
      reply.code(502).send({ success: false, error: 'Gagal mencari transaksi' });
    }
  });
}

module.exports = transactionRoutes;