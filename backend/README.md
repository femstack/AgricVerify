# AgriVerify Backend API

A secure, scalable Node.js backend for the AgriVerify platform - combating fake agricultural inputs in Nigeria.

## 🚀 Features

- **Authentication & Authorization**: JWT-based auth with role-based access control
- **Product Verification**: QR code and manual verification system
- **Supplier Management**: Verified supplier database with geolocation
- **Counterfeit Reporting**: Photo evidence and geolocation-based reporting
- **Educational Content**: Multi-language content management
- **USSD/SMS Support**: Feature phone accessibility
- **Admin Dashboard**: Comprehensive analytics and management tools
- **File Upload**: Cloudinary integration for images and documents
- **Geospatial Queries**: Location-based supplier and report analytics

## 📋 Prerequisites

- Node.js 16+ 
- MongoDB 4.4+
- Cloudinary account (for file storage)
- Africa's Talking account (for SMS/USSD)

## 🛠️ Installation

1. **Clone and setup**:
   ```bash
   cd backend
   npm install
   ```

2. **Environment Configuration**:
   ```bash
   cp .env.example .env
   # Edit .env with your actual credentials
   ```

3. **Database Setup**:
   ```bash
   # Make sure MongoDB is running
   npm run seed  # Populate with sample data
   ```

4. **Start Development Server**:
   ```bash
   npm run dev
   ```

## 📚 API Documentation

### Authentication Endpoints

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| POST | `/api/auth/register` | Register new user | Public |
| POST | `/api/auth/login` | User login | Public |
| POST | `/api/auth/refresh` | Refresh access token | Public |
| POST | `/api/auth/logout` | User logout | Private |
| GET | `/api/auth/me` | Get current user | Private |

### Product Verification

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| POST | `/api/verify` | Verify product authenticity | Public |
| GET | `/api/verify/history` | User verification history | Private |
| GET | `/api/verify/stats` | Verification statistics | Admin |
| GET | `/api/verify/product/:code` | Quick product lookup | Public |

### Supplier Management

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| POST | `/api/suppliers` | Create supplier profile | Supplier/Admin |
| GET | `/api/suppliers` | List verified suppliers | Public |
| GET | `/api/suppliers/:id` | Get supplier details | Public |
| PUT | `/api/suppliers/:id` | Update supplier | Owner/Admin |
| PUT | `/api/suppliers/:id/verify` | Verify supplier | Admin |
| GET | `/api/suppliers/nearby/:lat/:lng` | Find nearby suppliers | Public |

### Product Management

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| POST | `/api/products` | Create new product | Supplier/Admin |
| GET | `/api/products` | List products with filters | Public |
| GET | `/api/products/:id` | Get product details | Public |
| PUT | `/api/products/:id` | Update product | Owner/Admin |
| PUT | `/api/products/:id/verify` | Verify product | Admin |

### Counterfeit Reporting

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| POST | `/api/reports` | Submit counterfeit report | Private |
| GET | `/api/reports` | List reports | Private |
| GET | `/api/reports/:id` | Get report details | Private |
| PUT | `/api/reports/:id/status` | Update report status | Admin |
| POST | `/api/reports/:id/notes` | Add investigation note | Admin |
| GET | `/api/reports/analytics/hotspots` | Get counterfeit hotspots | Admin |

### Educational Content

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| POST | `/api/education` | Create educational content | Admin |
| GET | `/api/education` | List educational content | Public |
| GET | `/api/education/:id` | Get content details | Public |
| PUT | `/api/education/:id` | Update content | Admin |
| PUT | `/api/education/:id/publish` | Publish/unpublish content | Admin |
| POST | `/api/education/:id/engage` | Record user engagement | Private |

### Admin Dashboard

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| GET | `/api/admin/overview` | Dashboard overview | Admin |
| GET | `/api/admin/analytics` | Detailed analytics | Admin |
| GET | `/api/admin/pending-approvals` | Pending approvals | Admin |
| GET | `/api/admin/system-health` | System health metrics | Admin |

### USSD/SMS Integration

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| POST | `/api/ussd` | Handle USSD requests | Public |
| POST | `/api/ussd/sms` | Handle SMS requests | Public |

## 🔐 Authentication

The API uses JWT (JSON Web Tokens) for authentication:

```javascript
// Include in request headers
Authorization: Bearer <your-jwt-token>
```

### User Roles

- **Farmer**: Can verify products, submit reports, access education
- **Supplier**: Can manage products, view reports about their products
- **Admin**: Full access to all features and management tools

## 📊 Database Models

### User Model
- Personal information and authentication
- Location data with geospatial indexing
- Role-based permissions
- Language preferences

### Supplier Model
- Business information and certifications
- Geolocation for proximity searches
- Verification status and ratings
- Product catalog

### Product Model
- Detailed product specifications
- QR codes and unique identifiers
- Verification status and analytics
- Pricing and inventory management

### Report Model
- Counterfeit incident details
- Photo evidence and geolocation
- Investigation tracking
- Resolution management

### Verification Model
- Product verification history
- Method tracking (QR, manual, USSD, SMS)
- Geolocation and device information
- Analytics data

### Education Model
- Multi-language educational content
- Media files and metadata
- Engagement tracking
- Publication workflow

## 🌍 Geospatial Features

The API supports location-based queries:

```javascript
// Find suppliers within 50km
GET /api/suppliers/nearby/6.5244/3.3792?radius=50

// Get counterfeit hotspots
GET /api/reports/analytics/hotspots
```

## 📱 USSD/SMS Integration

### USSD Flow
```
*347*43*74#
├── 1. Verify Product
│   ├── 1. Enter Product Code
│   └── 2. Recent Verifications
├── 2. Find Suppliers
│   ├── 1. Lagos Suppliers
│   ├── 2. Kano Suppliers
│   └── 3. Other States
├── 3. Report Fake Product
└── 4. Help & Info
```

### SMS Commands
```
VERIFY AGR001234    - Verify product
SUPPLIERS LAGOS     - Find suppliers in Lagos
REPORT [details]    - Report counterfeit
HELP               - Get help information
```

## 🔒 Security Features

- **Password Hashing**: bcrypt with salt rounds
- **JWT Tokens**: Access and refresh token system
- **Rate Limiting**: Prevent API abuse
- **Input Validation**: Joi schema validation
- **CORS Protection**: Configured for frontend domains
- **Helmet**: Security headers
- **Data Sanitization**: XSS protection

## 📈 Analytics & Monitoring

The API provides comprehensive analytics:

- Verification trends and patterns
- Counterfeit hotspot mapping
- User engagement metrics
- System health monitoring
- Performance tracking

## 🚀 Deployment

### Environment Variables
Ensure all required environment variables are set:

```bash
# Database
MONGODB_URI=mongodb://localhost:27017/agriverify

# JWT
JWT_SECRET=your-secret-key
JWT_REFRESH_SECRET=your-refresh-secret

# File Storage
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# SMS/USSD
AFRICAS_TALKING_USERNAME=your-username
AFRICAS_TALKING_API_KEY=your-api-key

# Email
EMAIL_HOST=smtp.gmail.com
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
```

### Production Deployment

1. **Build and Start**:
   ```bash
   npm start
   ```

2. **Database Indexing**:
   ```bash
   npm run create-indexes
   ```

3. **Health Check**:
   ```bash
   curl http://your-domain/api/health
   ```

## 🧪 Testing

```bash
# Run tests
npm test

# Test specific endpoints
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@agriverify.ng","password":"admin123"}'
```

## 📞 Support

For technical support or questions:
- Email: tech@agriverify.ng
- Documentation: [API Docs](https://docs.agriverify.ng)
- GitHub Issues: [Report Issues](https://github.com/agriverify/backend/issues)

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.