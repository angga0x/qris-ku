async function pollingRoutes(fastify, options) {
  /**
   * GET /api/polling/status
   * Get polling service status
   */
  fastify.get('/api/polling/status', async (request, reply) => {
    try {
      const pollingService = fastify.pollingService;
      
      return {
        success: true,
        data: {
          isRunning: pollingService.isRunning,
          retryCount: pollingService.retryCount,
          interval: require('../config').polling.interval,
          enabled: require('../config').polling.enabled
        }
      };
    } catch (error) {
      console.error('Error getting polling status:', error);
      reply.code(500).send({ success: false, error: 'Gagal mendapatkan status polling' });
    }
  });

  /**
   * POST /api/polling/start
   * Start polling service manually
   */
  fastify.post('/api/polling/start', async (request, reply) => {
    try {
      const pollingService = fastify.pollingService;
      pollingService.start();
      
      return {
        success: true,
        message: 'Polling service started'
      };
    } catch (error) {
      console.error('Error starting polling service:', error);
      reply.code(500).send({ success: false, error: 'Gagal memulai polling service' });
    }
  });

  /**
   * POST /api/polling/stop
   * Stop polling service manually
   */
  fastify.post('/api/polling/stop', async (request, reply) => {
    try {
      const pollingService = fastify.pollingService;
      pollingService.stop();
      
      return {
        success: true,
        message: 'Polling service stopped'
      };
    } catch (error) {
      console.error('Error stopping polling service:', error);
      reply.code(500).send({ success: false, error: 'Gagal menghentikan polling service' });
    }
  });

  /**
   * POST /api/polling/poll-now
   * Trigger immediate poll
   */
  fastify.post('/api/polling/poll-now', async (request, reply) => {
    try {
      const pollingService = fastify.pollingService;
      await pollingService.poll();
      
      return {
        success: true,
        message: 'Manual poll completed'
      };
    } catch (error) {
      console.error('Error during manual poll:', error);
      reply.code(500).send({ success: false, error: 'Gagal melakukan polling manual' });
    }
  });

  /**
   * GET /api/external-transactions-local
   * Get external transactions from local database
   */
  fastify.get('/api/external-transactions-local', async (request, reply) => {
    try {
      const { limit = 50, offset = 0, status, issuer_name, is_new } = request.query;
      
      let query = 'SELECT * FROM external_transactions WHERE 1=1';
      const params = [];
      
      if (status) {
        query += ' AND status = ?';
        params.push(status);
      }
      
      if (issuer_name) {
        query += ' AND issuer_name = ?';
        params.push(issuer_name);
      }
      
      if (is_new !== undefined) {
        query += ' AND is_new = ?';
        params.push(is_new === 'true' ? 1 : 0);
      }
      
      query += ' ORDER BY date_created DESC LIMIT ? OFFSET ?';
      params.push(parseInt(limit), parseInt(offset));
      
      return new Promise((resolve, reject) => {
        fastify.db.all(query, params, (err, rows) => {
          if (err) {
            console.error('Error querying external transactions:', err.message);
            reply.code(500).send({ success: false, error: 'Gagal mendapatkan data transaksi eksternal' });
            reject(err);
            return;
          }

          resolve({
            success: true,
            data: rows,
            count: rows.length,
            source: 'local_database'
          });
        });
      });
    } catch (error) {
      console.error('Error getting external transactions:', error);
      reply.code(500).send({ success: false, error: 'Gagal mendapatkan data transaksi eksternal' });
    }
  });

  /**
   * GET /api/new-transactions
   * Get new unprocessed transactions
   */
  fastify.get('/api/new-transactions', async (request, reply) => {
    try {
      const pollingService = fastify.pollingService;
      const newTransactions = await pollingService.getNewTransactions();
      
      return {
        success: true,
        data: newTransactions,
        count: newTransactions.length
      };
    } catch (error) {
      console.error('Error getting new transactions:', error);
      reply.code(500).send({ success: false, error: 'Gagal mendapatkan transaksi baru' });
    }
  });

  /**
   * POST /api/mark-transactions-processed
   * Mark transactions as processed
   */
  fastify.post('/api/mark-transactions-processed', async (request, reply) => {
    try {
      const { tranids } = request.body;
      
      if (!Array.isArray(tranids) || tranids.length === 0) {
        reply.code(400).send({ success: false, error: 'tranids harus berupa array yang tidak kosong' });
        return;
      }
      
      const pollingService = fastify.pollingService;
      await pollingService.markTransactionsAsProcessed(tranids);
      
      return {
        success: true,
        message: `${tranids.length} transaksi telah ditandai sebagai diproses`
      };
    } catch (error) {
      console.error('Error marking transactions as processed:', error);
      reply.code(500).send({ success: false, error: 'Gagal menandai transaksi sebagai diproses' });
    }
  });

  /**
   * GET /api/polling/stats
   * Get polling statistics
   */
  fastify.get('/api/polling/stats', async (request, reply) => {
    try {
      return new Promise((resolve, reject) => {
        // Get total external transactions
        fastify.db.get('SELECT COUNT(*) as total FROM external_transactions', [], (err, totalRow) => {
          if (err) {
            reject(err);
            return;
          }
          
          // Get new transactions count
          fastify.db.get('SELECT COUNT(*) as new_count FROM external_transactions WHERE is_new = 1', [], (err2, newRow) => {
            if (err2) {
              reject(err2);
              return;
            }
            
            // Get transactions by status
            fastify.db.all('SELECT status, COUNT(*) as count FROM external_transactions GROUP BY status', [], (err3, statusRows) => {
              if (err3) {
                reject(err3);
                return;
              }
              
              const statusCounts = {};
              statusRows.forEach(row => {
                statusCounts[row.status] = row.count;
              });
              
              resolve({
                success: true,
                data: {
                  total: totalRow.total,
                  new: newRow.new_count,
                  processed: totalRow.total - newRow.new_count,
                  byStatus: statusCounts,
                  pollingStatus: {
                    isRunning: fastify.pollingService.isRunning,
                    retryCount: fastify.pollingService.retryCount
                  }
                }
              });
            });
          });
        });
      });
    } catch (error) {
      console.error('Error getting polling stats:', error);
      reply.code(500).send({ success: false, error: 'Gagal mendapatkan statistik polling' });
    }
  });
}

module.exports = pollingRoutes;