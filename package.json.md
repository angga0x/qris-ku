# Package.json Documentation

## Overview
Package.json adalah file konfigurasi Node.js yang mendefinisikan metadata project, dependencies, scripts, dan konfigurasi lainnya untuk sistem QRIS berbasis Fastify.

## Project Metadata

### Basic Information
```json
{
  "name": "qris-payment-system",
  "version": "1.0.0",
  "description": "QRIS Dynamic Payment System with Expiry Time and Real-time Polling",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js",
    "test": "jest"
  }
}
```

### Author and License
```json
{
  "author": "QRIS Development Team",
  "license": "MIT"
}
```

## Dependencies

### Production Dependencies
```json
{
  "dependencies": {
    "fastify": "^4.28.0",
    "sqlite3": "^5.1.7",
    "qrcode": "^1.5.3",
    "node-fetch": "^3.3.2",
    "joi": "^17.13.3",
    "@fastify/cors": "^9.0.1",
    "@fastify/static": "^7.0.4",
    "@fastify/rate-limit": "^9.1.0",
    "@fastify/helmet": "^11.1.1",
    "@fastify/compress": "^6.6.0"
  }
}
```

### Development Dependencies
```json
{
  "devDependencies": {
    "nodemon": "^3.1.4",
    "jest": "^29.7.0"
  }
}
```

## Dependency Details

### Core Dependencies

#### Fastify (^4.28.0)
- Web framework utama untuk aplikasi
- High performance dan low overhead
- Plugin-based architecture
- Built-in logging dan error handling

#### SQLite3 (^5.1.7)
- Database engine untuk penyimpanan lokal
- Lightweight dan tidak memerlukan server
- Support untuk transaksi kompleks
- Mudah di-deploy dan maintain

#### QRCode (^1.5.3)
- Library untuk generate QR code
- Support berbagai format output (PNG, SVG, UTF8)
- Customizable size dan colors
- Validasi QR code content

#### Node-Fetch (^3.3.2)
- HTTP client untuk integrasi API eksternal
- Promise-based API
- Support untuk semua HTTP methods
- Stream dan buffer handling

#### Joi (^17.13.3)
- Validation library untuk input sanitization
- Schema description language
- Support untuk complex validation rules
- Error handling yang detail

### Fastify Plugins

#### @fastify/cors (^9.0.1)
- Cross-Origin Resource Sharing middleware
- Configurable origin, methods, dan headers
- Pre-flight request handling
- Security enhancement

#### @fastify/static (^7.0.4)
- Static file serving
- Efficient file caching
- Customizable root directory
- Prefix-based routing

#### @fastify/rate-limit (^9.1.0)
- Request rate limiting
- Configurable limits per endpoint
- Memory dan Redis storage options
- DDoS protection

#### @fastify/helmet (^11.1.1)
- Security headers middleware
- Content Security Policy
- XSS protection
- Clickjacking protection

#### @fastify/compress (^6.6.0)
- Response compression
- Gzip dan deflate support
- Automatic content negotiation
- Bandwidth optimization

### Development Dependencies

#### Nodemon (^3.1.4)
- Development server dengan hot reload
- File watching dan automatic restart
- Configurable ignore patterns
- Performance monitoring

#### Jest (^29.7.0)
- Testing framework
- Unit dan integration testing
- Mocking capabilities
- Coverage reporting

## Scripts

### Start Script
```json
"start": "node server.js"
```
- Menjalankan aplikasi dalam mode production
- Menggunakan Node.js built-in module loader

### Development Script
```json
"dev": "nodemon server.js"
```
- Menjalankan aplikasi dalam mode development
- Automatic restart saat file berubah
- Logging yang lebih detail

### Test Script
```json
"test": "jest"
```
- Menjalankan semua test suite
- Coverage reporting
- Watch mode support

## Engine Requirements
```json
{
  "engines": {
    "node": ">=16.0.0",
    "npm": ">=8.0.0"
  }
}
```

### Node.js Version
- Minimum version: 16.0.0
- Rekomendasi: 18.x LTS
- Support untuk ES Modules
- Async/Await support

### NPM Version
- Minimum version: 8.0.0
- Lockfile version 2 support
- Workspaces support

## Package Management

### Installation
```bash
# Install semua dependencies
npm install

# Install production dependencies saja
npm install --production

# Install development dependencies
npm install --save-dev <package>
```

### Update Dependencies
```bash
# Update semua dependencies
npm update

# Update dependency spesifik
npm update <package>

# Check outdated dependencies
npm outdated
```

## Security Considerations

### Audit Dependencies
```bash
# Audit vulnerabilities
npm audit

# Fix vulnerabilities secara otomatis
npm audit fix
```

### Lockfile
- `package-lock.json` memastikan dependency consistency
- Version pinning untuk semua dependencies
- Reproducible builds

## Performance Considerations

### Dependency Loading
- Tree-shaking untuk mengurangi bundle size
- Lazy loading untuk dependencies opsional
- Caching untuk module resolution

### Memory Usage
- Efficient garbage collection
- Memory leak prevention
- Resource cleanup

## Deployment Considerations

### Production Installation
```bash
npm install --production
```
- Hanya menginstall production dependencies
- Mengurangi deployment size
- Meningkatkan security posture

### Environment Configuration
- Environment-specific dependencies
- Conditional loading berdasarkan NODE_ENV
- Configurable through environment variables

## Testing Considerations

### Test Environment
```json
{
  "scripts": {
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage"
  }
}
```

### Test Dependencies
- Jest untuk unit testing
- Supertest untuk integration testing
- SQLite in-memory database untuk testing

## Extensibility

### Adding New Dependencies
```bash
# Untuk production dependencies
npm install <package> --save

# Untuk development dependencies
npm install <package> --save-dev
```

### Custom Scripts
```json
{
  "scripts": {
    "build": "webpack",
    "lint": "eslint src/",
    "format": "prettier --write src/"
  }
}
```

## Best Practices

### Dependency Management
- Gunakan versi spesifik untuk stability
- Regular update untuk security patches
- Remove unused dependencies
- Audit dependencies secara berkala

### Version Control
- Commit package-lock.json
- Jangan commit node_modules
- Gunakan .gitignore yang sesuai

### Security
- Regular security audits
- Use trusted dependencies
- Monitor for vulnerabilities
- Update dependencies secara berkala

## Troubleshooting

### Common Issues
1. **Dependency conflicts**
   - Clear node_modules dan reinstall
   - Check version compatibility
   - Use npm ls untuk debugging

2. **Installation failures**
   - Check Node.js dan NPM versions
   - Clear npm cache
   - Check network connectivity

3. **Runtime errors**
   - Check dependency versions
   - Verify installation completeness
   - Check environment variables

### Resolution Steps
1. Remove node_modules dan package-lock.json
2. Clear npm cache: `npm cache clean --force`
3. Reinstall dependencies: `npm install`
4. Check for peer dependency issues
5. Verify Node.js version compatibility