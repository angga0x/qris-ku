const sqlite3 = require('sqlite3').verbose();

class DatabaseService {
  constructor() {
    this.db = null;
  }

  async connect() {
    return new Promise((resolve, reject) => {
      const dbPath = process.env.DB_PATH || './qris.db';
      
      this.db = new sqlite3.Database(dbPath, (err) => {
        if (err) {
          console.error('Error connecting to SQLite database:', err.message);
          reject(err);
        } else {
          console.log('Connected to SQLite database');
          this.initializeTables()
            .then(() => resolve(this.db))
            .catch(reject);
        }
      });
    });
  }

  async initializeTables() {
    return new Promise((resolve, reject) => {
      // Create local transactions table
      this.db.run(
        `CREATE TABLE IF NOT EXISTS transactions (
          transactionId TEXT PRIMARY KEY,
          nominal INTEGER,
          fee INTEGER,
          uniqueCents INTEGER,
          finalAmount INTEGER,
          payload TEXT,
          status TEXT,
          createdAt TEXT,
          expiresAt TEXT,
          lastChecked TEXT,
          gatewayReference TEXT,
          issuerName TEXT,
          customerName TEXT,
          reference TEXT
        )`,
        (err) => {
          if (err) {
            console.error('Error creating transactions table:', err.message);
            reject(err);
            return;
          }
          
          console.log('Transactions table ready');
          
          // Add expiresAt column if it doesn't exist (migration)
          this.db.run(
            `ALTER TABLE transactions ADD COLUMN expiresAt TEXT`,
            (alterErr) => {
              // Ignore error if column already exists
              if (alterErr && !alterErr.message.includes('duplicate column name')) {
                console.error('Error adding expiresAt column:', alterErr.message);
              } else if (!alterErr) {
                console.log('Added expiresAt column to transactions table');
              }
              
              // Create external transactions table
              this.db.run(
                `CREATE TABLE IF NOT EXISTS external_transactions (
                  tranid TEXT PRIMARY KEY,
                  date_created TEXT,
                  amount REAL,
                  status TEXT,
                  invoice_id TEXT,
                  date_settlement TEXT,
                  issuer_name TEXT,
                  customer_name TEXT,
                  rrn TEXT,
                  info TEXT,
                  synced_at TEXT,
                  is_new INTEGER DEFAULT 1
                )`,
                (err2) => {
                  if (err2) {
                    console.error('Error creating external_transactions table:', err2.message);
                    reject(err2);
                  } else {
                    console.log('External transactions table ready');
                    
                    // Update existing transactions without expiresAt to have default expiry
                    this.updateExistingTransactions()
                      .then(() => resolve())
                      .catch(reject);
                  }
                }
              );
            }
          );
        }
      );
    });
  }

  /**
   * Update existing transactions to have default expiry time
   */
  async updateExistingTransactions() {
    return new Promise((resolve, reject) => {
      // Set default expiry for existing transactions that don't have expiresAt
      const config = require('../config');
      const defaultExpiryMinutes = config.qris.expiryMinutes || 15;
      
      this.db.run(
        `UPDATE transactions
         SET expiresAt = datetime(createdAt, '+${defaultExpiryMinutes} minutes')
         WHERE expiresAt IS NULL AND status = 'pending'`,
        function (err) {
          if (err) {
            console.error('Error updating existing transactions with expiry:', err.message);
            reject(err);
          } else {
            if (this.changes > 0) {
              console.log(`Updated ${this.changes} existing transactions with default expiry time`);
            }
            resolve();
          }
        }
      );
    });
  }

  getConnection() {
    return this.db;
  }

  async close() {
    return new Promise((resolve, reject) => {
      if (this.db) {
        this.db.close((err) => {
          if (err) {
            console.error('Error closing database:', err.message);
            reject(err);
          } else {
            console.log('Database connection closed');
            resolve();
          }
        });
      } else {
        resolve();
      }
    });
  }
}

module.exports = DatabaseService;