# Validation Schemas Documentation

## Overview
Validation Schemas menggunakan Joi untuk memvalidasi semua request input di aplikasi QRIS, memastikan data yang masuk sesuai dengan format yang diharapkan.

## Dependencies
- `joi` - Validation library

## Schemas

### generateQrisSchema
Validasi untuk generate QRIS endpoint.

```javascript
{
  nominal: Joi.number().integer().min(1000).required(),
  expiryMinutes: Joi.number().integer().min(1).max(1440).optional(),
  generateImage: Joi.boolean().optional(),
  imageWidth: Joi.number().integer().min(100).max(1000).optional()
}
```

**Rules:**
- `nominal`: Required, integer, minimum 1000 (Rp. 1.000)
- `expiryMinutes`: Optional, integer, range 1-1440 menit (1 jam - 24 jam)
- `generateImage`: Optional, boolean
- `imageWidth`: Optional, integer, range 100-1000 pixel

### transactionIdSchema
Validasi untuk transaction ID parameter.

```javascript
{
  transactionId: Joi.string().required()
}
```

**Rules:**
- `transactionId`: Required, string

### invoiceIdSchema
Validasi untuk invoice ID parameter.

```javascript
{
  invoiceId: Joi.string().required()
}
```

**Rules:**
- `invoiceId`: Required, string

### extendExpirySchema
Validasi untuk extend expiry endpoint.

```javascript
{
  additionalMinutes: Joi.number().integer().min(1).max(1440).required()
}
```

**Rules:**
- `additionalMinutes`: Required, integer, range 1-1440 menit

### cleanupOldSchema
Validasi untuk cleanup old data endpoints.

```javascript
{
  days: Joi.number().integer().min(1).max(365).required()
}
```

**Rules:**
- `days`: Required, integer, range 1-365 hari

### cleanupExpiredSchema
Validasi untuk cleanup expired transactions endpoint.

```javascript
{
  daysOld: Joi.number().integer().min(1).max(365).required()
}
```

**Rules:**
- `daysOld`: Required, integer, range 1-365 hari

### createTransactionSchema
Validasi untuk create transaction endpoint.

```javascript
{
  transactionId: Joi.string().required(),
  amount: Joi.number().integer().min(1000).required()
}
```

**Rules:**
- `transactionId`: Required, string
- `amount`: Required, integer, minimum 1000

### markProcessedSchema
Validasi untuk mark transactions processed endpoint.

```javascript
{
  tranids: Joi.array().items(Joi.string()).min(1).required()
}
```

**Rules:**
- `tranids`: Required, array of strings, minimum 1 item

### externalTransactionsSchema
Validasi untuk external transactions query parameters.

```javascript
{
  dateStart: Joi.string().isoDate().optional(),
  dateEnd: Joi.string().isoDate().optional(),
  nominal: Joi.number().integer().optional(),
  customer: Joi.string().optional(),
  issuerName: Joi.string().optional(),
  status: Joi.string().optional(),
  offset: Joi.number().integer().min(0).optional()
}
```

**Rules:**
- `dateStart`: Optional, ISO date format
- `dateEnd`: Optional, ISO date format
- `nominal`: Optional, integer
- `customer`: Optional, string
- `issuerName`: Optional, string
- `status`: Optional, string
- `offset`: Optional, integer, minimum 0

### qrImagesSchema
Validasi untuk QR images query parameters.

```javascript
{
  limit: Joi.number().integer().min(1).max(100).optional(),
  offset: Joi.number().integer().min(0).optional()
}
```

**Rules:**
- `limit`: Optional, integer, range 1-100
- `offset`: Optional, integer, minimum 0

### generateQrImageSchema
Validasi untuk generate QR image endpoints.

```javascript
{
  payload: Joi.string().required(),
  transactionId: Joi.string().optional(),
  width: Joi.number().integer().min(100).max(1000).optional()
}
```

**Rules:**
- `payload`: Required, string
- `transactionId`: Optional, string
- `width`: Optional, integer, range 100-1000

### filenameSchema
Validasi untuk filename parameter.

```javascript
{
  filename: Joi.string().regex(/^[a-zA-Z0-9_.-]+$/).required()
}
```

**Rules:**
- `filename`: Required, string dengan regex untuk mencegah path traversal

## Usage

### Route Validation
Schema digunakan dalam route handlers dengan Fastify validation:

```javascript
fastify.post('/generate-qris', {
  schema: {
    body: generateQrisSchema
  }
}, async (request, reply) => {
  // Handler logic
});
```

### Manual Validation
Schema juga dapat digunakan untuk validasi manual:

```javascript
const { error, value } = generateQrisSchema.validate(request.body);
if (error) {
  throw new Error(`Validation error: ${error.details[0].message}`);
}
```

## Error Handling
Joi validation errors secara otomatis dikonversi ke HTTP 400 Bad Request dengan pesan error yang jelas:

```json
{
  "statusCode": 400,
  "error": "Bad Request",
  "message": "Invalid request payload: \"nominal\" must be greater than or equal to 1000"
}
```

## Extensibility
Schema dirancang untuk mudah dikembangkan:
- Penambahan field baru tanpa merusak struktur
- Modifikasi rules dengan mudah
- Reusability antar endpoint
- Konsistensi validasi di seluruh aplikasi

## Performance Considerations
- Schema di-compile saat aplikasi start
- Validasi dilakukan secara synchronous
- Minimal overhead untuk setiap request
- Caching schema untuk reuse