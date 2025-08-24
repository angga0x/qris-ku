require('dotenv').config();

const config = {
  server: {
    port: process.env.PORT || 3000,
    host: '0.0.0.0',
    logger: true
  },
  
  database: {
    path: process.env.DB_PATH || './qris.db'
  },
  
  environment: {
    nodeEnv: process.env.NODE_ENV || 'development'
  },
  
  qris: {
    feePercentage: parseFloat(process.env.QRIS_FEE_PERCENTAGE || '0.007'),
    expiryMinutes: parseInt(process.env.QRIS_EXPIRY_MINUTES) || 15, // Default 15 menit
    cleanupIntervalMinutes: parseInt(process.env.QRIS_CLEANUP_INTERVAL_MINUTES) || 60 // Cleanup setiap 1 jam
  },
  
  interceptProvider: {
    baseURL: process.env.QRIS_INTERCEPT_API_URL || 'https://m.qris.online/restapi/backend/v2.1',
    authURL: process.env.QRIS_INTERCEPT_AUTH_URL || 'https://myprofit.interactiveholic.net/restapi/inholic-app/api//auth/loginbyemail.php',
    token: process.env.QRIS_INTERCEPT_API_TOKEN || 'YOUR_BEARER_TOKEN_HERE',
    mid: process.env.QRIS_INTERCEPT_MID || 'FM2406300319',
    email: process.env.QRIS_INTERCEPT_EMAIL,
    clientId: process.env.QRIS_INTERCEPT_CLIENT_ID,
    clientSecret: process.env.QRIS_INTERCEPT_CLIENT_SECRET
  },
  
  polling: {
    enabled: process.env.POLLING_ENABLED !== 'false', // Default enabled
    interval: parseInt(process.env.POLLING_INTERVAL) || 10000, // 10 seconds default
    maxRetries: parseInt(process.env.POLLING_MAX_RETRIES) || 3,
    retryDelay: parseInt(process.env.POLLING_RETRY_DELAY) || 2000 // 2 seconds
  }
};

module.exports = config;