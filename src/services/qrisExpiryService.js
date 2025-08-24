const config = require('../config');

class QrisExpiryService {
  constructor(database) {
    this.db = database;
    this.expiryMinutes = config.qris.expiryMinutes;
    this.cleanupIntervalMinutes = config.qris.cleanupIntervalMinutes;
    this.cleanupInterval = null;
  }

  /**
   * Calculate expiry time from current time
   * @param {number} minutes - Minutes from now (optional, uses config default)
   * @returns {string} - ISO string of expiry time
   */
  calculateExpiryTime(minutes = null) {
    const expiryMinutes = minutes || this.expiryMinutes;
    const expiryTime = new Date();
    expiryTime.setMinutes(expiryTime.getMinutes() + expiryMinutes);
    return expiryTime.toISOString();
  }

  /**
   * Check if a transaction is expired
   * @param {string} expiresAt - ISO string of expiry time
   * @returns {boolean} - True if expired
   */
  isExpired(expiresAt) {
    if (!expiresAt) return false;
    const now = new Date();
    const expiry = new Date(expiresAt);
    return now > expiry;
  }

  /**
   * Check if a transaction is expired by transaction ID
   * @param {string} transactionId - Transaction ID to check
   * @returns {Promise<Object>} - Object with expiry status and info
   */
  async checkTransactionExpiry(transactionId) {
    return new Promise((resolve, reject) => {
      this.db.get(
        'SELECT transactionId, expiresAt, status, createdAt FROM transactions WHERE transactionId = ?',
        [transactionId],
        (err, row) => {
          if (err) {
            reject(err);
            return;
          }

          if (!row) {
            resolve({
              found: false,
              expired: false,
              message: 'Transaction not found'
            });
            return;
          }

          const expired = this.isExpired(row.expiresAt);
          const now = new Date();
          const expiryTime = new Date(row.expiresAt);
          const timeRemaining = expired ? 0 : Math.max(0, expiryTime - now);

          resolve({
            found: true,
            expired,
            transactionId: row.transactionId,
            status: row.status,
            createdAt: row.createdAt,
            expiresAt: row.expiresAt,
            timeRemainingMs: timeRemaining,
            timeRemainingMinutes: Math.ceil(timeRemaining / (1000 * 60)),
            message: expired ? 'Transaction has expired' : 'Transaction is still valid'
          });
        }
      );
    });
  }

  /**
   * Mark expired transactions as expired in database
   * @returns {Promise<number>} - Number of transactions marked as expired
   */
  async markExpiredTransactions() {
    return new Promise((resolve, reject) => {
      const now = new Date().toISOString();
      
      this.db.run(
        `UPDATE transactions 
         SET status = 'expired' 
         WHERE expiresAt < ? AND status = 'pending'`,
        [now],
        function (err) {
          if (err) {
            reject(err);
          } else {
            console.log(`Marked ${this.changes} transactions as expired`);
            resolve(this.changes);
          }
        }
      );
    });
  }

  /**
   * Get all expired transactions
   * @param {number} limit - Limit number of results
   * @returns {Promise<Array>} - Array of expired transactions
   */
  async getExpiredTransactions(limit = 100) {
    return new Promise((resolve, reject) => {
      const now = new Date().toISOString();
      
      this.db.all(
        `SELECT * FROM transactions 
         WHERE expiresAt < ? 
         ORDER BY expiresAt DESC 
         LIMIT ?`,
        [now, limit],
        (err, rows) => {
          if (err) {
            reject(err);
          } else {
            resolve(rows);
          }
        }
      );
    });
  }

  /**
   * Get transactions expiring soon
   * @param {number} warningMinutes - Minutes before expiry to warn
   * @param {number} limit - Limit number of results
   * @returns {Promise<Array>} - Array of transactions expiring soon
   */
  async getTransactionsExpiringSoon(warningMinutes = 5, limit = 100) {
    return new Promise((resolve, reject) => {
      const now = new Date();
      const warningTime = new Date(now.getTime() + (warningMinutes * 60 * 1000));
      
      this.db.all(
        `SELECT * FROM transactions 
         WHERE expiresAt BETWEEN ? AND ? 
         AND status = 'pending'
         ORDER BY expiresAt ASC 
         LIMIT ?`,
        [now.toISOString(), warningTime.toISOString(), limit],
        (err, rows) => {
          if (err) {
            reject(err);
          } else {
            resolve(rows);
          }
        }
      );
    });
  }

  /**
   * Clean up old expired transactions
   * @param {number} daysOld - Delete transactions older than this many days
   * @returns {Promise<number>} - Number of transactions deleted
   */
  async cleanupOldExpiredTransactions(daysOld = 7) {
    return new Promise((resolve, reject) => {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysOld);
      
      this.db.run(
        `DELETE FROM transactions 
         WHERE status = 'expired' 
         AND expiresAt < ?`,
        [cutoffDate.toISOString()],
        function (err) {
          if (err) {
            reject(err);
          } else {
            console.log(`Cleaned up ${this.changes} old expired transactions`);
            resolve(this.changes);
          }
        }
      );
    });
  }

  /**
   * Start automatic cleanup process
   */
  startAutomaticCleanup() {
    if (this.cleanupInterval) {
      console.log('Automatic cleanup is already running');
      return;
    }

    console.log(`Starting automatic QRIS expiry cleanup every ${this.cleanupIntervalMinutes} minutes`);
    
    // Run immediately
    this.performCleanup();
    
    // Set interval
    this.cleanupInterval = setInterval(() => {
      this.performCleanup();
    }, this.cleanupIntervalMinutes * 60 * 1000);
  }

  /**
   * Stop automatic cleanup process
   */
  stopAutomaticCleanup() {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
      console.log('Automatic QRIS expiry cleanup stopped');
    }
  }

  /**
   * Perform cleanup tasks
   */
  async performCleanup() {
    try {
      console.log('Performing QRIS expiry cleanup...');
      
      // Mark expired transactions
      const expiredCount = await this.markExpiredTransactions();
      
      // Clean up old expired transactions (older than 7 days)
      const cleanedCount = await this.cleanupOldExpiredTransactions(7);
      
      console.log(`Cleanup completed: ${expiredCount} marked as expired, ${cleanedCount} old transactions deleted`);
      
    } catch (error) {
      console.error('Error during QRIS expiry cleanup:', error);
    }
  }

  /**
   * Get expiry statistics
   * @returns {Promise<Object>} - Statistics about transaction expiry
   */
  async getExpiryStatistics() {
    return new Promise((resolve, reject) => {
      const now = new Date().toISOString();
      
      // Get counts for different statuses
      this.db.all(
        `SELECT 
           COUNT(*) as total,
           SUM(CASE WHEN status = 'pending' AND expiresAt > ? THEN 1 ELSE 0 END) as active,
           SUM(CASE WHEN status = 'expired' THEN 1 ELSE 0 END) as expired,
           SUM(CASE WHEN status = 'pending' AND expiresAt <= ? THEN 1 ELSE 0 END) as pending_expired,
           SUM(CASE WHEN status = 'success' THEN 1 ELSE 0 END) as paid
         FROM transactions`,
        [now, now],
        (err, rows) => {
          if (err) {
            reject(err);
          } else {
            const stats = rows[0];
            resolve({
              total: stats.total,
              active: stats.active,
              expired: stats.expired,
              pendingExpired: stats.pending_expired,
              paid: stats.paid,
              expiryMinutes: this.expiryMinutes,
              cleanupIntervalMinutes: this.cleanupIntervalMinutes
            });
          }
        }
      );
    });
  }

  /**
   * Extend transaction expiry time
   * @param {string} transactionId - Transaction ID to extend
   * @param {number} additionalMinutes - Additional minutes to add
   * @returns {Promise<Object>} - Result of extension
   */
  async extendTransactionExpiry(transactionId, additionalMinutes = null) {
    const extensionMinutes = additionalMinutes || this.expiryMinutes;
    
    return new Promise((resolve, reject) => {
      // First check if transaction exists and is not expired
      this.db.get(
        'SELECT * FROM transactions WHERE transactionId = ?',
        [transactionId],
        (err, row) => {
          if (err) {
            reject(err);
            return;
          }

          if (!row) {
            resolve({
              success: false,
              message: 'Transaction not found'
            });
            return;
          }

          if (row.status !== 'pending') {
            resolve({
              success: false,
              message: `Cannot extend transaction with status: ${row.status}`
            });
            return;
          }

          // Calculate new expiry time
          const currentExpiry = new Date(row.expiresAt);
          const newExpiry = new Date(currentExpiry.getTime() + (extensionMinutes * 60 * 1000));
          
          // Update expiry time
          this.db.run(
            'UPDATE transactions SET expiresAt = ? WHERE transactionId = ?',
            [newExpiry.toISOString(), transactionId],
            function (updateErr) {
              if (updateErr) {
                reject(updateErr);
              } else {
                resolve({
                  success: true,
                  transactionId,
                  oldExpiresAt: row.expiresAt,
                  newExpiresAt: newExpiry.toISOString(),
                  extensionMinutes,
                  message: `Transaction expiry extended by ${extensionMinutes} minutes`
                });
              }
            }
          );
        }
      );
    });
  }
}

module.exports = QrisExpiryService;