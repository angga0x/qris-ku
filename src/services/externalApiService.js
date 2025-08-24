/**
 * Service untuk mengelola integrasi dengan API eksternal QRIS (Intercept Provider)
 */

const axios = require('axios');
const config = require('../config');

class ExternalApiService {
  constructor() {
    this.baseURL = config.interceptProvider.baseURL;
    this.authURL = config.interceptProvider.authURL;
    this.token = config.interceptProvider.token;
    this.mid = config.interceptProvider.mid;
    this.email = config.interceptProvider.email;
    this.clientId = config.interceptProvider.clientId;
    this.clientSecret = config.interceptProvider.clientSecret;
    
    this.client = axios.create({
      baseURL: this.baseURL,
      headers: {
        'Authorization': `Bearer ${this.token}`,
        'Content-Type': 'application/json'
      }
    });
    
    // Inisialisasi client untuk autentikasi
    this.authClient = axios.create({
      baseURL: '',
      headers: {
        'Content-Type': 'application/json'
      }
    });
  }

  /**
   * Mendapatkan daftar transaksi QRIS dari API eksternal
   * @param {Object} options - Opsi filter untuk transaksi
   * @param {string} options.dateStart - Tanggal awal (format: YYYY-MM-DD)
   * @param {string} options.dateEnd - Tanggal akhir (format: YYYY-MM-DD)
   * @param {string} options.nominal - Nominal transaksi (opsional)
   * @param {string} options.customer - Nama/ID customer (opsional)
   * @param {string} options.issuerName - Nama issuer/bank (opsional)
   * @param {string} options.status - Status transaksi (opsional)
   * @param {number} options.offset - Offset untuk pagination (opsional)
   * @returns {Promise<Object>} - Hasil transaksi
   */
  async getTransactions(options = {}) {
    try {
      const {
        dateStart = new Date().toISOString().split('T')[0], // Default hari ini
        dateEnd = new Date().toISOString().split('T')[0],  // Default hari ini
        nominal = '',
        customer = '',
        issuerName = 'all',
        status = '',
        offset = ''
      } = options;

      // Dapatkan client dengan token yang valid
      const client = await this.getValidClient();
      
      const response = await client.get('/gettransactionqris.php', {
        params: {
          mid: this.mid,
          customer,
          nominal,
          date_start: dateStart,
          date_end: dateEnd,
          offset,
          issuer_name: issuerName,
          status
        }
      });

      return response.data;
    } catch (error) {
      console.error('Error getting transactions from External API:', error);
      throw new Error(`Failed to get transactions: ${error.message}`);
    }
  }

  /**
   * Mencari transaksi berdasarkan ID transaksi
   * @param {string} transactionId - ID transaksi yang dicari
   * @param {number} days - Jumlah hari ke belakang untuk pencarian (default: 7)
   * @returns {Promise<Object|null>} - Data transaksi atau null jika tidak ditemukan
   */
  async findTransactionById(transactionId, days = 7) {
    try {
      // Hitung tanggal mulai (hari ini - days)
      const today = new Date();
      const startDate = new Date(today);
      startDate.setDate(today.getDate() - days);
      
      const dateStart = startDate.toISOString().split('T')[0];
      const dateEnd = today.toISOString().split('T')[0];

      // Dapatkan semua transaksi dalam rentang waktu
      const result = await this.getTransactions({
        dateStart,
        dateEnd
      });

      if (result.status === 'success' && result.data && result.data.length > 0) {
        // Cari transaksi dengan ID yang cocok
        const transaction = result.data.find(tx => tx.tranid === transactionId);
        return transaction || null;
      }
      
      return null;
    } catch (error) {
      console.error('Error finding transaction by ID:', error);
      throw new Error(`Failed to find transaction: ${error.message}`);
    }
  }

  /**
   * Mencari transaksi berdasarkan invoice ID
   * @param {string} invoiceId - Invoice ID yang dicari
   * @param {number} days - Jumlah hari ke belakang untuk pencarian (default: 7)
   * @returns {Promise<Object|null>} - Data transaksi atau null jika tidak ditemukan
   */
  async findTransactionByInvoiceId(invoiceId, days = 7) {
    try {
      // Hitung tanggal mulai (hari ini - days)
      const today = new Date();
      const startDate = new Date(today);
      startDate.setDate(today.getDate() - days);
      
      const dateStart = startDate.toISOString().split('T')[0];
      const dateEnd = today.toISOString().split('T')[0];

      // Dapatkan semua transaksi dalam rentang waktu
      const result = await this.getTransactions({
        dateStart,
        dateEnd
      });

      if (result.status === 'success' && result.data && result.data.length > 0) {
        // Cari transaksi dengan invoice ID yang cocok
        const transaction = result.data.find(tx => tx.invoice_id === invoiceId);
        return transaction || null;
      }
      
      return null;
    } catch (error) {
      console.error('Error finding transaction by invoice ID:', error);
      throw new Error(`Failed to find transaction: ${error.message}`);
    }
  }

  /**
   * Mengecek status transaksi berdasarkan ID transaksi
   * @param {string} transactionId - ID transaksi yang dicari
   * @returns {Promise<Object>} - Status transaksi
   */
  async checkTransactionStatus(transactionId) {
    try {
      const transaction = await this.findTransactionById(transactionId);
      
      if (!transaction) {
        return {
          success: false,
          status: 'not_found',
          message: 'Transaksi tidak ditemukan'
        };
      }
      
      return {
        success: true,
        status: transaction.status,
        transactionId: transaction.tranid,
        amount: parseFloat(transaction.amount),
        date: transaction.date_created,
        issuerName: transaction.issuer_name,
        customerName: transaction.customer_name.trim(),
        invoiceId: transaction.invoice_id,
        rrn: transaction.RRN
      };
    } catch (error) {
      console.error('Error checking transaction status:', error);
      throw new Error(`Failed to check transaction status: ${error.message}`);
    }
  }

  /**
   * Melakukan login untuk mendapatkan bearer token
   * @returns {Promise<string>} - Bearer token
   */
  async login() {
    try {
      const currentDate = new Date();
      const formattedDate = currentDate.toISOString().replace('T', ' ').substring(0, 19);
      
      const payload = {
        email: this.email || 'anggxmail@gmail.com',
        clientId: this.clientId || 'YHhafu23897Hf289TFA8947Gf39GD274bgfy3YGuifa9bfay94GUg9FGgadifgvagfa9GUA3yf9238ag',
        clientSecret: this.clientSecret || 'Hy6atVcmMcaoef638GYD24g',
        deviceName: 'gracelte|phoneUserQRIS',
        loginAt: formattedDate,
        version_code: '503',
        version_name: '1.4.2'
      };

      const response = await axios.post(this.authURL, payload);
      
      if (response.data && response.data.status === 'success' && response.data.token) {
        // Update token dan header client
        this.token = response.data.token;
        this.client.defaults.headers['Authorization'] = `Bearer ${this.token}`;
        
        return this.token;
      } else {
        throw new Error('Login failed: Invalid response format');
      }
    } catch (error) {
      console.error('Error during login:', error);
      throw new Error(`Login failed: ${error.message}`);
    }
  }
  
  /**
   * Memperbarui token jika diperlukan dan mengembalikan client yang valid
   * @returns {Promise<axios>} - Axios client dengan token yang valid
   */
  async getValidClient() {
    try {
      // Jika token tidak ada, lakukan login
      if (!this.token || this.token === 'YOUR_BEARER_TOKEN_HERE') {
        await this.login();
      }
      
      return this.client;
    } catch (error) {
      console.error('Error getting valid client:', error);
      throw new Error(`Failed to get valid client: ${error.message}`);
    }
  }
}

module.exports = ExternalApiService;