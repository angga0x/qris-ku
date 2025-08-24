// Load environment variables
const config = require('../config');
const crc = require('crc');
const qrcode = require('qrcode-terminal');
const QRImageService = require('./qrImageService');
const QrisExpiryService = require('./qrisExpiryService');

/**
 * Helper: bangun field EMV (ID 2 digit + LEN 2 digit + VALUE)
 */
function tag(id, value) {
  if (typeof id !== 'string' || id.length !== 2) {
    throw new Error(`EMV tag id harus 2 digit string. Dapat: "${id}"`);
  }
  const val = value ?? '';
  const len = String(val.length).padStart(2, '0');
  if (len.length !== 2) {
    throw new Error(`Panjang tag melebihi 99: ${id} length=${val.length}`);
  }
  return `${id}${len}${val}`;
}

/**
 * Konstanta payload dasar QRIS (tanpa amount, tanpa CRC)
 * NOTE: Ini berasal dari issuer-mu. Biarkan sesuai kebutuhan mu.
 * Bagian ini mewakili TLV awal (00, 01, 26/62, 51/44/.., 52, 53, 58, 59, 60, 61, 62, dst),
 * di sini aku pertahankan string aslinya dari kamu.
 */
const BASE_PAYLOAD_PREFIX =
  "000201010211" + // Format Indicator + POI Method (dynamic)
  "26620013ID.FINPAY.WWW01189360077732406303190212FM24063003190303UKE" + // Merchant Account (contoh kamu)
  "51440014ID.CO.QRIS.WWW0215ID10232488089830303UKE" + // Additional data
  "52045699" + // MCC (5699) – pastikan sesuai
  "5303360";   // Currency 360 (IDR)

/**
 * Build payload penuh tanpa CRC, lalu hitung CRC dan gabungkan
 */
function buildPayloadWithAmount(finalAmount) {
  // Tag 54 = Transaction Amount
  const amountStr = String(finalAmount);

  // Panjang Tag 54 harus <= 99 char (dua digit length field)
  if (amountStr.length > 99) {
    throw new Error('Nilai Amount terlalu panjang untuk EMV (max 99 chars).');
  }

  // Sisipkan Tag 54
  let payload = BASE_PAYLOAD_PREFIX + tag('54', amountStr);

  // Merchant info lain (dari string kamu sebelumnya)
  // Pastikan nilai real sesuai merchant milikmu
  payload += "5802ID"      // Country Code
          +  "5909NEARSTORE" // Merchant Name
          +  "6009TANGERANG" // City
          +  "610515520"     // Postal Code (misal)
          +  "62070703A01";  // Additional data / merchant info (custom)

  // CRC: tambahkan "6304" saat menghitung
  const toCrc = payload + "6304";
  const crcValue = crc.crc16ccitt(toCrc).toString(16).toUpperCase().padStart(4, '0');

  // Append CRC field
  payload += `6304${crcValue}`;

  return payload;
}

/**
 * Generate Transaction ID unik
 */
function generateTransactionId(nominal, uniqueCents) {
  const timestamp = Date.now();
  return `TRX-${timestamp}-${nominal}-${uniqueCents}`;
}

class QrisService {
  constructor() {
    this.qrImageService = new QRImageService();
  }

  /**
   * Menghasilkan QRIS
   * @param {number} nominal - total dasar (tanpa fee & kode unik)
   * @param {boolean} showQR - tampilkan QR di terminal (qrcode-terminal)
   * @param {boolean} generateImage - generate QR code image file
   * @param {Object} imageOptions - options for QR image generation
   * @param {number} expiryMinutes - custom expiry time in minutes (optional)
   */
  static async generateQris(nominal, showQR = false, generateImage = true, imageOptions = {}, expiryMinutes = null) {
    try {
      // Validasi basic
      if (!Number.isFinite(nominal) || nominal <= 0) {
        throw new Error('Nominal harus angka > 0');
      }
      if (!Number.isInteger(nominal)) {
        throw new Error('Nominal harus bilangan bulat (dalam Rupiah)');
      }

      // Hitung fee
      const feePercentage = config.qris.feePercentage;
      if (!Number.isFinite(feePercentage) || feePercentage < 0) {
        throw new Error('QRIS_FEE_PERCENTAGE tidak valid');
      }
      const fee = Math.ceil(nominal * feePercentage);

      // Generate unique code based on nominal amount to keep it proportional
      let uniqueCents;
      if (nominal <= 1000) {
        // For small amounts (≤ Rp.1000), use 1-9 cents
        uniqueCents = Math.floor(Math.random() * 9) + 1; // 1..9
      } else if (nominal <= 10000) {
        // For medium amounts (≤ Rp.10000), use 1-50 cents
        uniqueCents = Math.floor(Math.random() * 50) + 1; // 1..50
      } else {
        // For larger amounts (> Rp.10000), use 1-99 cents
        uniqueCents = Math.floor(Math.random() * 99) + 1; // 1..99
      }

      // Final amount (dalam rupiah, integer)
      const finalAmount = nominal + fee + uniqueCents;

      // Build payload + CRC
      const payload = buildPayloadWithAmount(finalAmount);

      // Print QR di terminal (opsional)
      if (showQR) {
        qrcode.generate(payload, { small: true });
      }

      // Calculate expiry time
      const qrisExpiryService = new QrisExpiryService();
      const expiresAt = qrisExpiryService.calculateExpiryTime(expiryMinutes);

      const result = {
        nominal,
        fee,
        uniqueCents,
        finalAmount,
        payload,
        transactionId: generateTransactionId(nominal, uniqueCents),
        expiresAt,
        expiryMinutes: expiryMinutes || config.qris.expiryMinutes
      };

      // Generate QR code image (opsional)
      if (generateImage) {
        try {
          const qrImageService = new QRImageService();
          const imageResult = await qrImageService.generateQRImage(
            payload,
            result.transactionId,
            imageOptions
          );
          
          result.qrImage = {
            filename: imageResult.filename,
            filePath: imageResult.relativePath,
            absolutePath: imageResult.absolutePath,
            size: imageResult.size,
            format: imageResult.format
          };
        } catch (error) {
          console.error('Error generating QR image:', error);
          // Don't fail the whole process if image generation fails
          result.qrImage = {
            error: error.message
          };
        }
      }

      return result;
    } catch (err) {
      console.error('Error generating QRIS:', err);
      throw err;
    }
  }

  /**
   * Generate Transaction ID unik
   */
  static generateTransactionId(nominal, uniqueCents) {
    return generateTransactionId(nominal, uniqueCents);
  }
}

module.exports = QrisService;