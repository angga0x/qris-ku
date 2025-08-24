const QrisExpiryService = require('../services/qrisExpiryService');

async function qrisExpiryRoutes(fastify, options) {
  const qrisExpiryService = new QrisExpiryService(fastify.db);

  /**
   * GET /api/qris-expiry/check/:transactionId
   * Check if a QRIS transaction is expired
   */
  fastify.get('/api/qris-expiry/check/:transactionId', async (request, reply) => {
    try {
      const { transactionId } = request.params;
      
      const expiryInfo = await qrisExpiryService.checkTransactionExpiry(transactionId);
      
      if (!expiryInfo.found) {
        reply.code(404).send({ success: false, error: 'Transaction not found' });
        return;
      }

      return {
        success: true,
        data: expiryInfo
      };

    } catch (error) {
      console.error('Error checking transaction expiry:', error);
      reply.code(500).send({ success: false, error: 'Failed to check transaction expiry' });
    }
  });

  /**
   * GET /api/qris-expiry/expired
   * Get all expired transactions
   */
  fastify.get('/api/qris-expiry/expired', async (request, reply) => {
    try {
      const { limit = 50 } = request.query;
      
      const expiredTransactions = await qrisExpiryService.getExpiredTransactions(parseInt(limit));
      
      return {
        success: true,
        data: expiredTransactions,
        count: expiredTransactions.length
      };

    } catch (error) {
      console.error('Error getting expired transactions:', error);
      reply.code(500).send({ success: false, error: 'Failed to get expired transactions' });
    }
  });

  /**
   * GET /api/qris-expiry/expiring-soon
   * Get transactions expiring soon
   */
  fastify.get('/api/qris-expiry/expiring-soon', async (request, reply) => {
    try {
      const { warningMinutes = 5, limit = 50 } = request.query;
      
      const expiringSoon = await qrisExpiryService.getTransactionsExpiringSoon(
        parseInt(warningMinutes), 
        parseInt(limit)
      );
      
      return {
        success: true,
        data: expiringSoon,
        count: expiringSoon.length,
        warningMinutes: parseInt(warningMinutes)
      };

    } catch (error) {
      console.error('Error getting transactions expiring soon:', error);
      reply.code(500).send({ success: false, error: 'Failed to get transactions expiring soon' });
    }
  });

  /**
   * POST /api/qris-expiry/mark-expired
   * Mark expired transactions as expired
   */
  fastify.post('/api/qris-expiry/mark-expired', async (request, reply) => {
    try {
      const expiredCount = await qrisExpiryService.markExpiredTransactions();
      
      return {
        success: true,
        message: `Marked ${expiredCount} transactions as expired`
      };

    } catch (error) {
      console.error('Error marking expired transactions:', error);
      reply.code(500).send({ success: false, error: 'Failed to mark expired transactions' });
    }
  });

  /**
   * POST /api/qris-expiry/cleanup
   * Clean up old expired transactions
   */
  fastify.post('/api/qris-expiry/cleanup', async (request, reply) => {
    try {
      const { daysOld = 7 } = request.body || {};
      
      const cleanedCount = await qrisExpiryService.cleanupOldExpiredTransactions(parseInt(daysOld));
      
      return {
        success: true,
        message: `Cleaned up ${cleanedCount} old expired transactions (older than ${daysOld} days)`
      };

    } catch (error) {
      console.error('Error cleaning up expired transactions:', error);
      reply.code(500).send({ success: false, error: 'Failed to cleanup expired transactions' });
    }
  });

  /**
   * POST /api/qris-expiry/extend/:transactionId
   * Extend transaction expiry time
   */
  fastify.post('/api/qris-expiry/extend/:transactionId', async (request, reply) => {
    try {
      const { transactionId } = request.params;
      const { additionalMinutes } = request.body || {};
      
      const result = await qrisExpiryService.extendTransactionExpiry(
        transactionId, 
        additionalMinutes ? parseInt(additionalMinutes) : null
      );
      
      if (result.success) {
        return {
          success: true,
          data: result
        };
      } else {
        reply.code(400).send({ success: false, error: result.message });
      }

    } catch (error) {
      console.error('Error extending transaction expiry:', error);
      reply.code(500).send({ success: false, error: 'Failed to extend transaction expiry' });
    }
  });

  /**
   * GET /api/qris-expiry/statistics
   * Get expiry statistics
   */
  fastify.get('/api/qris-expiry/statistics', async (request, reply) => {
    try {
      const stats = await qrisExpiryService.getExpiryStatistics();
      
      return {
        success: true,
        data: stats
      };

    } catch (error) {
      console.error('Error getting expiry statistics:', error);
      reply.code(500).send({ success: false, error: 'Failed to get expiry statistics' });
    }
  });

  /**
   * POST /api/qris-expiry/start-cleanup
   * Start automatic cleanup process
   */
  fastify.post('/api/qris-expiry/start-cleanup', async (request, reply) => {
    try {
      qrisExpiryService.startAutomaticCleanup();
      
      return {
        success: true,
        message: 'Automatic QRIS expiry cleanup started'
      };

    } catch (error) {
      console.error('Error starting automatic cleanup:', error);
      reply.code(500).send({ success: false, error: 'Failed to start automatic cleanup' });
    }
  });

  /**
   * POST /api/qris-expiry/stop-cleanup
   * Stop automatic cleanup process
   */
  fastify.post('/api/qris-expiry/stop-cleanup', async (request, reply) => {
    try {
      qrisExpiryService.stopAutomaticCleanup();
      
      return {
        success: true,
        message: 'Automatic QRIS expiry cleanup stopped'
      };

    } catch (error) {
      console.error('Error stopping automatic cleanup:', error);
      reply.code(500).send({ success: false, error: 'Failed to stop automatic cleanup' });
    }
  });
}

module.exports = qrisExpiryRoutes;