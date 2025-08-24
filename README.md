# 🏦 QRIS Dynamic Payment System

Sistem pembayaran QRIS dinamis berbasis Fastify dengan fitur expiry time, QR code image generation, real-time polling, dan manajemen transaksi yang lengkap.

## 📋 Daftar Isi

- [Fitur Utama](#-fitur-utama)
- [Instalasi](#-instalasi)
- [Konfigurasi](#-konfigurasi)
- [Struktur Project](#-struktur-project)
- [API Documentation](#-api-documentation)
- [Database Schema](#-database-schema)
- [Environment Variables](#-environment-variables)
- [Deployment](#-deployment)
- [Troubleshooting](#-troubleshooting)

## 🚀 Fitur Utama

### ✅ QRIS Generation dengan Expiry Time
- **Dynamic QRIS**: Generate QRIS dengan nominal dan waktu expiry yang dapat dikustomisasi
- **Smart Unique Code**: Kode unik proporsional berdasarkan nominal transaksi
- **Auto Expiry**: Sistem otomatis menandai transaksi expired dan membersihkan data lama

### ✅ QR Code Image Generation
- **Auto Generate**: Setiap QRIS otomatis menghasilkan gambar QR code
- **Multiple Format**: Support PNG, Data URL, dan Buffer
- **File Management**: Penyimpanan terorganisir dengan cleanup otomatis

### ✅ Real-time External API Polling
- **5-Second Polling**: Monitoring transaksi baru dari API eksternal
- **Auto Sync**: Sinkronisasi otomatis status pembayaran
- **New Transaction Detection**: Deteksi transaksi masuk secara real-time

### ✅ Modular Architecture
- **Fastify Framework**: Performa tinggi dengan plugin system
- **Clean Architecture**: Separation of concerns dengan struktur yang jelas
- **Scalable Design**: Mudah dikembangkan dan dimaintain

## 📦 Instalasi

### Prerequisites
- Node.js >= 16.x
- npm >= 8.x
- SQLite3

### Quick Start

```bash
# Clone repository
git clone <repository-url>
cd qris-payment-system

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env
# Edit .env sesuai konfigurasi Anda

# Start server
npm start
```

### Development Mode

```bash
# Install nodemon untuk development
npm install -g nodemon

# Start in development mode
nodemon server.js
```

## ⚙️ Konfigurasi

### Environment Variables

Buat file `.env` di root directory:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database Configuration
DB_PATH=./qris.db

# QRIS Configuration
QRIS_FEE_PERCENTAGE=0.007
QRIS_EXPIRY_MINUTES=15
QRIS_CLEANUP_INTERVAL_MINUTES=60

# External API Configuration
QRIS_INTERCEPT_API_URL=https://m.qris.online/restapi/backend/v2.1
QRIS_INTERCEPT_AUTH_URL=https://myprofit.interactiveholic.net/restapi/inholic-app/api//auth/loginbyemail.php
QRIS_INTERCEPT_API_TOKEN=YOUR_BEARER_TOKEN_HERE
QRIS_INTERCEPT_MID=FM2406300319
QRIS_INTERCEPT_EMAIL=your-email@example.com
QRIS_INTERCEPT_CLIENT_ID=your-client-id
QRIS_INTERCEPT_CLIENT_SECRET=your-client-secret

# Polling Configuration
POLLING_ENABLED=true
POLLING_INTERVAL=5000
POLLING_MAX_RETRIES=3
POLLING_RETRY_DELAY=2000
```

## 🏗️ Struktur Project

```
d:/QRIS/
├── src/
│   ├── app.js                      # Main application builder
│   ├── config/
│   │   └── index.js               # Centralized configuration
│   ├── database/
│   │   └── databaseService.js     # Database connection & migration
│   ├── plugins/
│   │   ├── index.js               # Plugin registry
│   │   ├── database.js            # Database plugin
│   │   ├── logging.js             # Request logging plugin
│   │   ├── polling.js             # External API polling plugin
│   │   └── qrisExpiry.js          # QRIS expiry management plugin
│   ├── routes/
│   │   ├── index.js               # Route registry
│   │   ├── qris.js                # QRIS generation routes
│   │   ├── transactions.js        # Transaction management routes
│   │   ├── polling.js             # Polling management routes
│   │   ├── qrImage.js             # QR image management routes
│   │   └── qrisExpiry.js          # Expiry management routes
│   ├── schemas/
│   │   └── validation.js          # Joi validation schemas
│   └── services/
│       ├── qrisService.js         # QRIS generation logic
│       ├── externalApiService.js  # External API integration
│       ├── pollingService.js      # Polling & synchronization logic
│       ├── qrImageService.js      # QR image generation service
│       └── qrisExpiryService.js   # Expiry management service
├── QR/                            # QR code images storage
├── server.js                      # Server entry point
├── package.json                   # Dependencies & scripts
├── .env                          # Environment variables
├── qris.db                       # SQLite database (auto-created)
└── README.md                     # This documentation
```

## 📚 API Documentation

### Base URL
```
http://localhost:3000
```

### Authentication
Saat ini sistem tidak menggunakan authentication. Untuk production, disarankan menambahkan API key atau JWT authentication.

---

## 🎯 QRIS Generation APIs

### Generate QRIS
Generate QRIS code dengan expiry time dan QR image.

**Endpoint:** `POST /api/generate-qris`

**Request Body:**
```json
{
  "nominal": 100000,           // Required: Nominal dalam Rupiah
  "expiryMinutes": 30,         // Optional: Custom expiry (1-1440 menit)
  "generateImage": true,       // Optional: Generate QR image (default: true)
  "imageWidth": 400           // Optional: QR image width (100-1000px)
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "transactionId": "TRX-1756021234567-100000-25",
    "nominal": 100000,
    "fee": 700,
    "finalAmount": 100725,
    "payload": "000201010211266200...",
    "expiresAt": "2025-08-24T09:00:00.000Z",
    "expiryMinutes": 30,
    "qrImage": {
      "filename": "qris_TRX-1756021234567-100000-25_2025-08-24T08-30-00-000Z.png",
      "filePath": "QR/qris_TRX-1756021234567-100000-25_2025-08-24T08-30-00-000Z.png",
      "absolutePath": "/path/to/QR/qris_TRX-1756021234567-100000-25_2025-08-24T08-30-00-000Z.png",
      "size": 400,
      "format": "png"
    }
  }
}
```

---

## 💳 Transaction Management APIs

### Check Transaction Status
Cek status transaksi dengan validasi expiry.

**Endpoint:** `GET /api/check-transaction/:transactionId`

**Response (Active):**
```json
{
  "success": true,
  "data": {
    "transactionId": "TRX-1756021234567-100000-25",
    "status": "success",
    "nominal": 100000,
    "finalAmount": 100725,
    "lastChecked": "2025-08-24T08:45:00.000Z",
    "rrn": "29a903f95617",
    "issuerName": "BNI",
    "customerName": "Sdr ANGGA PRATAMA"
  }
}
```

**Response (Expired):**
```json
{
  "success": false,
  "error": "Transaksi telah kedaluwarsa",
  "expiryInfo": {
    "found": true,
    "expired": true,
    "transactionId": "TRX-1756021234567-100000-25",
    "expiresAt": "2025-08-24T08:45:00.000Z",
    "timeRemainingMs": 0,
    "message": "Transaction has expired"
  }
}
```

### Create Transaction Reference
Buat reference untuk transaksi yang sudah di-generate.

**Endpoint:** `POST /api/create-transaction`

**Request Body:**
```json
{
  "transactionId": "TRX-1756021234567-100000-25",
  "amount": 100725
}
```

### Get All Transactions
Ambil semua transaksi lokal.

**Endpoint:** `GET /api/transactions`

### Get External Transactions
Ambil transaksi dari API eksternal dengan filter.

**Endpoint:** `GET /api/external-transactions`

**Query Parameters:**
- `dateStart`: Tanggal mulai (YYYY-MM-DD)
- `dateEnd`: Tanggal akhir (YYYY-MM-DD)
- `nominal`: Filter nominal
- `customer`: Filter customer
- `issuerName`: Filter issuer
- `status`: Filter status
- `offset`: Pagination offset

### Find Transaction by Invoice ID
Cari transaksi berdasarkan invoice ID.

**Endpoint:** `GET /api/find-transaction/:invoiceId`

---

## 🖼️ QR Image Management APIs

### Download QR Image
Download file gambar QR code.

**Endpoint:** `GET /api/qr-image/:filename`

**Response:** Binary PNG image

### List QR Images
List semua gambar QR yang tersimpan.

**Endpoint:** `GET /api/qr-images`

**Query Parameters:**
- `limit`: Jumlah maksimal hasil (default: 50)
- `offset`: Pagination offset (default: 0)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "filename": "qris_TRX-123_2025-08-24T08-30-00.png",
      "relativePath": "QR/qris_TRX-123_2025-08-24T08-30-00.png",
      "size": 15420,
      "created": "2025-08-24T08:30:00.000Z",
      "modified": "2025-08-24T08:30:00.000Z",
      "downloadUrl": "/api/qr-image/qris_TRX-123_2025-08-24T08-30-00.png"
    }
  ],
  "total": 1,
  "count": 1,
  "offset": 0,
  "limit": 50
}
```

### Delete QR Image
Hapus file gambar QR.

**Endpoint:** `DELETE /api/qr-image/:filename`

### Cleanup Old QR Images
Bersihkan gambar QR yang sudah lama.

**Endpoint:** `POST /api/qr-images/cleanup`

**Request Body:**
```json
{
  "days": 7  // Hapus gambar lebih dari 7 hari
}
```

### Generate QR Image (Standalone)
Generate gambar QR dari payload tertentu.

**Endpoint:** `POST /api/generate-qr-image`

**Request Body:**
```json
{
  "payload": "000201010211266200...",
  "transactionId": "TRX-123",
  "width": 400
}
```

### Generate QR Data URL
Generate QR code sebagai base64 data URL.

**Endpoint:** `POST /api/generate-qr-dataurl`

**Request Body:**
```json
{
  "payload": "000201010211266200...",
  "width": 400
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "dataURL": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...",
    "format": "png",
    "width": 400
  }
}
```

---

## ⏰ QRIS Expiry Management APIs

### Check Transaction Expiry
Cek status expiry transaksi tertentu.

**Endpoint:** `GET /api/qris-expiry/check/:transactionId`

**Response:**
```json
{
  "success": true,
  "data": {
    "found": true,
    "expired": false,
    "transactionId": "TRX-123",
    "status": "pending",
    "createdAt": "2025-08-24T08:30:00.000Z",
    "expiresAt": "2025-08-24T08:45:00.000Z",
    "timeRemainingMs": 900000,
    "timeRemainingMinutes": 15,
    "message": "Transaction is still valid"
  }
}
```

### Get Expired Transactions
Ambil semua transaksi yang sudah expired.

**Endpoint:** `GET /api/qris-expiry/expired`

**Query Parameters:**
- `limit`: Jumlah maksimal hasil (default: 50)

### Get Transactions Expiring Soon
Ambil transaksi yang akan expired dalam waktu dekat.

**Endpoint:** `GET /api/qris-expiry/expiring-soon`

**Query Parameters:**
- `warningMinutes`: Menit sebelum expired untuk warning (default: 5)
- `limit`: Jumlah maksimal hasil (default: 50)

### Mark Expired Transactions
Tandai transaksi expired secara manual.

**Endpoint:** `POST /api/qris-expiry/mark-expired`

### Extend Transaction Expiry
Perpanjang waktu expiry transaksi.

**Endpoint:** `POST /api/qris-expiry/extend/:transactionId`

**Request Body:**
```json
{
  "additionalMinutes": 30  // Tambah 30 menit
}
```

### Cleanup Old Expired Transactions
Bersihkan transaksi expired yang sudah lama.

**Endpoint:** `POST /api/qris-expiry/cleanup`

**Request Body:**
```json
{
  "daysOld": 7  // Hapus transaksi expired > 7 hari
}
```

### Get Expiry Statistics
Ambil statistik expiry transaksi.

**Endpoint:** `GET /api/qris-expiry/statistics`

**Response:**
```json
{
  "success": true,
  "data": {
    "total": 150,
    "active": 45,
    "expired": 80,
    "pendingExpired": 5,
    "paid": 20,
    "expiryMinutes": 15,
    "cleanupIntervalMinutes": 60
  }
}
```

### Start/Stop Automatic Cleanup
Kontrol proses cleanup otomatis.

**Endpoints:**
- `POST /api/qris-expiry/start-cleanup`
- `POST /api/qris-expiry/stop-cleanup`

---

## 🔄 Polling Management APIs

### Get Polling Status
Cek status service polling.

**Endpoint:** `GET /api/polling/status`

**Response:**
```json
{
  "success": true,
  "data": {
    "isRunning": true,
    "retryCount": 0,
    "interval": 5000,
    "enabled": true
  }
}
```

### Control Polling Service
Kontrol service polling.

**Endpoints:**
- `POST /api/polling/start` - Mulai polling
- `POST /api/polling/stop` - Hentikan polling
- `POST /api/polling/poll-now` - Trigger polling manual

### Get External Transactions (Local DB)
Ambil transaksi eksternal dari database lokal.

**Endpoint:** `GET /api/external-transactions-local`

**Query Parameters:**
- `limit`: Jumlah maksimal hasil (default: 50)
- `offset`: Pagination offset (default: 0)
- `status`: Filter status
- `issuer_name`: Filter issuer
- `is_new`: Filter transaksi baru (true/false)

### Get New Transactions
Ambil transaksi baru yang belum diproses.

**Endpoint:** `GET /api/new-transactions`

### Mark Transactions as Processed
Tandai transaksi sebagai sudah diproses.

**Endpoint:** `POST /api/mark-transactions-processed`

**Request Body:**
```json
{
  "tranids": ["71703771", "71703756", "71703710"]
}
```

### Get Polling Statistics
Ambil statistik polling.

**Endpoint:** `GET /api/polling/stats`

**Response:**
```json
{
  "success": true,
  "data": {
    "total": 25,
    "new": 3,
    "processed": 22,
    "byStatus": {
      "success": 20,
      "pending": 3,
      "failed": 2
    },
    "pollingStatus": {
      "isRunning": true,
      "retryCount": 0
    }
  }
}
```

---

## 🗄️ Database Schema

### Transactions Table
```sql
CREATE TABLE transactions (
  transactionId TEXT PRIMARY KEY,
  nominal INTEGER,
  fee INTEGER,
  uniqueCents INTEGER,
  finalAmount INTEGER,
  payload TEXT,
  status TEXT,
  createdAt TEXT,
  expiresAt TEXT,              -- Waktu expiry (ISO string)
  lastChecked TEXT,
  gatewayReference TEXT,
  issuerName TEXT,
  customerName TEXT,
  reference TEXT
);
```

### External Transactions Table
```sql
CREATE TABLE external_transactions (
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
  is_new INTEGER DEFAULT 1     -- 1 = baru, 0 = sudah diproses
);
```

## 🔧 Environment Variables

### Server Configuration
| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3000` | Port server |
| `NODE_ENV` | `development` | Environment mode |

### Database Configuration
| Variable | Default | Description |
|----------|---------|-------------|
| `DB_PATH` | `./qris.db` | Path file database SQLite |

### QRIS Configuration
| Variable | Default | Description |
|----------|---------|-------------|
| `QRIS_FEE_PERCENTAGE` | `0.007` | Persentase fee (0.7%) |
| `QRIS_EXPIRY_MINUTES` | `15` | Default expiry time (menit) |
| `QRIS_CLEANUP_INTERVAL_MINUTES` | `60` | Interval cleanup otomatis (menit) |

### External API Configuration
| Variable | Required | Description |
|----------|----------|-------------|
| `QRIS_INTERCEPT_API_URL` | Yes | Base URL API eksternal |
| `QRIS_INTERCEPT_AUTH_URL` | Yes | URL autentikasi |
| `QRIS_INTERCEPT_API_TOKEN` | Yes | Bearer token |
| `QRIS_INTERCEPT_MID` | Yes | Merchant ID |
| `QRIS_INTERCEPT_EMAIL` | No | Email untuk login |
| `QRIS_INTERCEPT_CLIENT_ID` | No | Client ID |
| `QRIS_INTERCEPT_CLIENT_SECRET` | No | Client Secret |

### Polling Configuration
| Variable | Default | Description |
|----------|---------|-------------|
| `POLLING_ENABLED` | `true` | Enable/disable polling |
| `POLLING_INTERVAL` | `5000` | Interval polling (ms) |
| `POLLING_MAX_RETRIES` | `3` | Maksimal retry |
| `POLLING_RETRY_DELAY` | `2000` | Delay retry (ms) |

## 🚀 Deployment

### Production Setup

1. **Environment Setup**
```bash
# Set production environment
export NODE_ENV=production

# Set production database path
export DB_PATH=/var/lib/qris/qris.db

# Set production port
export PORT=8080
```

2. **Process Manager (PM2)**
```bash
# Install PM2
npm install -g pm2

# Start with PM2
pm2 start server.js --name "qris-api"

# Save PM2 configuration
pm2 save
pm2 startup
```

3. **Nginx Reverse Proxy**
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:8080;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Serve QR images directly
    location /api/qr-image/ {
        alias /path/to/your/QR/;
        expires 1d;
        add_header Cache-Control "public, immutable";
    }
}
```

### Docker Deployment

**Dockerfile:**
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

RUN mkdir -p QR

EXPOSE 3000

CMD ["node", "server.js"]
```

**docker-compose.yml:**
```yaml
version: '3.8'

services:
  qris-api:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DB_PATH=/app/data/qris.db
    volumes:
      - ./data:/app/data
      - ./QR:/app/QR
    restart: unless-stopped
```

## 🔍 Troubleshooting

### Common Issues

#### 1. Database Migration Error
**Error:** `SQLITE_ERROR: no such column: expiresAt`

**Solution:** Sistem akan otomatis menambahkan kolom yang hilang. Jika masih error, hapus file database dan restart server.

```bash
rm qris.db
npm start
```

#### 2. QR Image Generation Failed
**Error:** `Failed to generate QR code image`

**Solution:** Pastikan folder QR ada dan memiliki permission write.

```bash
mkdir QR
chmod 755 QR
```

#### 3. External API Connection Failed
**Error:** `Failed to get transactions from External API`

**Solution:** Periksa konfigurasi API dan koneksi internet.

```bash
# Test API connection
curl -H "Authorization: Bearer YOUR_TOKEN" \
     "https://m.qris.online/restapi/backend/v2.1/gettransactionqris.php?mid=YOUR_MID"
```

#### 4. Polling Service Not Starting
**Error:** `Polling service is disabled`

**Solution:** Pastikan `POLLING_ENABLED=true` di file `.env`.

#### 5. High Memory Usage
**Cause:** Terlalu banyak QR images atau transaksi lama.

**Solution:** Jalankan cleanup manual.

```bash
# Cleanup via API
curl -X POST http://localhost:3000/api/qr-images/cleanup \
     -H "Content-Type: application/json" \
     -d '{"days": 7}'

curl -X POST http://localhost:3000/api/qris-expiry/cleanup \
     -H "Content-Type: application/json" \
     -d '{"daysOld": 7}'
```

### Performance Optimization

#### 1. Database Optimization
```sql
-- Add indexes for better performance
CREATE INDEX idx_transactions_status ON transactions(status);
CREATE INDEX idx_transactions_expires_at ON transactions(expiresAt);
CREATE INDEX idx_external_transactions_is_new ON external_transactions(is_new);
```

#### 2. Memory Management
- Set reasonable cleanup intervals
- Limit QR image retention period
- Monitor database size regularly

#### 3. API Rate Limiting
Tambahkan rate limiting untuk production:

```javascript
// Install: npm install @fastify/rate-limit
await fastify.register(require('@fastify/rate-limit'), {
  max: 100,
  timeWindow: '1 minute'
});
```

### Monitoring & Logging

#### 1. Health Check Endpoint
Tambahkan health check:

```javascript
fastify.get('/health', async (request, reply) => {
  return {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage()
  };
});
```

#### 2. Structured Logging
Gunakan structured logging untuk production:

```javascript
const fastify = require('fastify')({
  logger: {
    level: 'info',
    transport: {
      target: 'pino-pretty',
      options: {
        translateTime: 'HH:MM:ss Z',
        ignore: 'pid,hostname'
      }
    }
  }
});
```

## 📞 Support

Untuk pertanyaan atau issue, silakan buat issue di repository atau hubungi tim development.

## 📄 License

MIT License - Lihat file LICENSE untuk detail lengkap.

---

**© 2025 QRIS Dynamic Payment System**