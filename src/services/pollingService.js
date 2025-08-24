const ExternalApiService = require('./externalApiService');
const config = require('../config');

class PollingService {
  constructor(database) {
    this.db = database;
    this.externalApiService = new ExternalApiService();
    this.isRunning = false;
    this.intervalId = null;
    this.retryCount = 0;
  }

  /**
   * Start the polling service
   */
  start() {
    if (this.isRunning) {
      console.log('Polling service is already running');
      return;
    }

    if (!config.polling.enabled) {
      console.log('Polling service is disabled');
      return;
    }

    console.log(`Starting polling service with interval: ${config.polling.interval}ms`);
    this.isRunning = true;
    this.poll(); // Run immediately
    this.intervalId = setInterval(() => this.poll(), config.polling.interval);
  }

  /**
   * Stop the polling service
   */
  stop() {
    if (!this.isRunning) {
      console.log('Polling service is not running');
      return;
    }

    console.log('Stopping polling service');
    this.isRunning = false;
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  /**
   * Perform a single poll operation
   */
  async poll() {
    try {
      console.log('Polling external API for new transactions...');
      
      // Get today's date for polling
      const today = new Date().toISOString().split('T')[0];
      
      const options = {
        dateStart: today,
        dateEnd: today,
        issuerName: 'all'
      };

      const result = await this.externalApiService.getTransactions(options);
      
      if (result.status === 'success' && result.data && result.data.length > 0) {
        const newTransactions = await this.syncTransactions(result.data);
        
        if (newTransactions.length > 0) {
          console.log(`Found ${newTransactions.length} new transactions`);
          // Emit event or trigger webhook here if needed
          this.onNewTransactions(newTransactions);
        } else {
          console.log('No new transactions found');
        }
      } else {
        console.log('No transactions returned from external API');
      }

      // Reset retry count on successful poll
      this.retryCount = 0;

    } catch (error) {
      console.error('Error during polling:', error.message);
      this.handlePollingError(error);
    }
  }

  /**
   * Sync external transactions with local database
   * @param {Array} externalTransactions - Transactions from external API
   * @returns {Array} - New transactions that were added
   */
  async syncTransactions(externalTransactions) {
    const newTransactions = [];

    for (const transaction of externalTransactions) {
      try {
        const exists = await this.checkTransactionExists(transaction.tranid);
        
        if (!exists) {
          await this.insertExternalTransaction(transaction);
          newTransactions.push(transaction);
        } else {
          // Update existing transaction if status changed
          await this.updateExternalTransaction(transaction);
        }
      } catch (error) {
        console.error(`Error syncing transaction ${transaction.tranid}:`, error.message);
      }
    }

    return newTransactions;
  }

  /**
   * Check if transaction exists in local database
   * @param {string} tranid - Transaction ID
   * @returns {Promise<boolean>}
   */
  checkTransactionExists(tranid) {
    return new Promise((resolve, reject) => {
      this.db.get(
        'SELECT tranid FROM external_transactions WHERE tranid = ?',
        [tranid],
        (err, row) => {
          if (err) {
            reject(err);
          } else {
            resolve(!!row);
          }
        }
      );
    });
  }

  /**
   * Insert new external transaction
   * @param {Object} transaction - Transaction data
   */
  insertExternalTransaction(transaction) {
    return new Promise((resolve, reject) => {
      const syncedAt = new Date().toISOString();
      
      this.db.run(
        `INSERT INTO external_transactions 
         (tranid, date_created, amount, status, invoice_id, date_settlement, 
          issuer_name, customer_name, rrn, info, synced_at, is_new) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          transaction.tranid,
          transaction.date_created,
          parseFloat(transaction.amount),
          transaction.status,
          transaction.invoice_id,
          transaction.date_settlement || '',
          transaction.issuer_name,
          transaction.customer_name.trim(),
          transaction.RRN,
          transaction.info || '',
          syncedAt,
          1 // is_new = true
        ],
        function (err) {
          if (err) {
            reject(err);
          } else {
            console.log(`Inserted new transaction: ${transaction.tranid}`);
            resolve();
          }
        }
      );
    });
  }

  /**
   * Update existing external transaction
   * @param {Object} transaction - Transaction data
   */
  updateExternalTransaction(transaction) {
    return new Promise((resolve, reject) => {
      const syncedAt = new Date().toISOString();
      
      this.db.run(
        `UPDATE external_transactions 
         SET amount = ?, status = ?, date_settlement = ?, 
             issuer_name = ?, customer_name = ?, rrn = ?, 
             info = ?, synced_at = ?
         WHERE tranid = ?`,
        [
          parseFloat(transaction.amount),
          transaction.status,
          transaction.date_settlement || '',
          transaction.issuer_name,
          transaction.customer_name.trim(),
          transaction.RRN,
          transaction.info || '',
          syncedAt,
          transaction.tranid
        ],
        function (err) {
          if (err) {
            reject(err);
          } else {
            resolve();
          }
        }
      );
    });
  }

  /**
   * Handle polling errors with retry logic
   * @param {Error} error - The error that occurred
   */
  handlePollingError(error) {
    this.retryCount++;
    
    if (this.retryCount >= config.polling.maxRetries) {
      console.error(`Polling failed ${config.polling.maxRetries} times. Stopping polling service.`);
      this.stop();
      return;
    }

    console.log(`Polling error (attempt ${this.retryCount}/${config.polling.maxRetries}). Retrying in ${config.polling.retryDelay}ms...`);
    
    // Retry after delay
    setTimeout(() => {
      if (this.isRunning) {
        this.poll();
      }
    }, config.polling.retryDelay);
  }

  /**
   * Handle new transactions (can be extended for webhooks, notifications, etc.)
   * @param {Array} newTransactions - Array of new transactions
   */
  onNewTransactions(newTransactions) {
    // Log new transactions
    newTransactions.forEach(transaction => {
      console.log(`New transaction detected:`, {
        tranid: transaction.tranid,
        amount: transaction.amount,
        status: transaction.status,
        issuer_name: transaction.issuer_name,
        customer_name: transaction.customer_name.trim(),
        date_created: transaction.date_created
      });
    });

    // Here you can add additional logic like:
    // - Send webhooks
    // - Send notifications
    // - Update related local transactions
    // - Trigger business logic
  }

  /**
   * Get new transactions that haven't been processed
   * @returns {Promise<Array>}
   */
  getNewTransactions() {
    return new Promise((resolve, reject) => {
      this.db.all(
        'SELECT * FROM external_transactions WHERE is_new = 1 ORDER BY date_created DESC',
        [],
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
   * Mark transactions as processed
   * @param {Array} tranids - Array of transaction IDs to mark as processed
   */
  markTransactionsAsProcessed(tranids) {
    return new Promise((resolve, reject) => {
      const placeholders = tranids.map(() => '?').join(',');
      
      this.db.run(
        `UPDATE external_transactions SET is_new = 0 WHERE tranid IN (${placeholders})`,
        tranids,
        function (err) {
          if (err) {
            reject(err);
          } else {
            resolve();
          }
        }
      );
    });
  }
}

module.exports = PollingService;