# API Documentation - Toko Pakaian

Complete reference untuk semua API endpoints.

## Base URL

- Development: `http://localhost:5000/api`
- Production: `https://your-domain.com/api`

## Authentication

Header untuk protected endpoints:
```
Authorization: Bearer {JWT_TOKEN}
```

## Endpoints

### Health Check

**GET** `/health`

Check if server running.

Response:
```json
{
  "status": "OK",
  "message": "Toko Pakaian Backend is running"
}
```

---

## Auth Endpoints

### Register

**POST** `/auth/register`

Create new user account.

Request:
```json
{
  "full_name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword123"
}
```

Success Response (201):
```json
{
  "message": "User registered successfully",
  "user": {
    "id": 1,
    "email": "john@example.com",
    "full_name": "John Doe",
    "created_at": "2024-03-31T10:00:00Z"
  }
}
```

Error Response (400):
```json
{
  "error": "Email already registered"
}
```

---

### Login

**POST** `/auth/login`

Authenticate user and get JWT token.

Request:
```json
{
  "email": "john@example.com",
  "password": "securepassword123"
}
```

Success Response (200):
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiZW1haWwiOiJqb2huQGV4YW1wbGUuY29tIiwiaWF0IjoxNjExOTkwMDAwLCJleHAiOjE2MTE5OTMwMDB9.TJVA95OrM7E2cBab30RMHrHDcEfxjoYZgeFONFh7HgQ",
  "user": {
    "id": 1,
    "email": "john@example.com",
    "full_name": "John Doe"
  }
}
```

Error Response (401):
```json
{
  "error": "Invalid email or password"
}
```

---

### Verify Token

**POST** `/auth/verify`

Verify JWT token is valid.

Headers:
```
Authorization: Bearer {token}
```

Success Response (200):
```json
{
  "message": "Token valid",
  "user": {
    "id": 1,
    "email": "john@example.com"
  }
}
```

Error Response (401):
```json
{
  "error": "Invalid token"
}
```

---

## Product Endpoints

### Get All Products

**GET** `/products`

Get all products with optional filtering.

Query Parameters:
- `category` (optional): Filter by category
  - Accepted values: `T-shirt`, `Pants`, `Dress`, `Jackets`, `Accessories`

Examples:
```
GET /products
GET /products?category=T-shirt
```

Success Response (200):
```json
[
  {
    "id": 1,
    "name": "Kaos Premium",
    "description": "Kaos 100% cotton berkualitas tinggi",
    "price": 89000,
    "stock": 50,
    "image_url": "https://example.com/kaos.jpg",
    "category": "T-shirt",
    "size": "M",
    "color": "Hitam",
    "user_id": 1,
    "created_at": "2024-03-31T10:00:00Z",
    "updated_at": "2024-03-31T10:00:00Z"
  },
  {
    "id": 2,
    "name": "Celana Jeans",
    "description": "Celana jeans premium slim fit",
    "price": 199000,
    "stock": 30,
    "image_url": "https://example.com/jeans.jpg",
    "category": "Pants",
    "size": "32",
    "color": "Biru",
    "user_id": 1,
    "created_at": "2024-03-31T10:05:00Z",
    "updated_at": "2024-03-31T10:05:00Z"
  }
]
```

---

### Get Single Product

**GET** `/products/:id`

Get specific product by ID.

Parameters:
- `id` (required): Product ID

Example:
```
GET /products/1
```

Success Response (200):
```json
{
  "id": 1,
  "name": "Kaos Premium",
  "description": "Kaos 100% cotton berkualitas tinggi",
  "price": 89000,
  "stock": 50,
  "image_url": "https://example.com/kaos.jpg",
  "category": "T-shirt",
  "size": "M",
  "color": "Hitam",
  "user_id": 1,
  "created_at": "2024-03-31T10:00:00Z",
  "updated_at": "2024-03-31T10:00:00Z"
}
```

Error Response (404):
```json
{
  "error": "Product not found"
}
```

---

### Create Product

**POST** `/products`

Create new product. **Requires authentication**.

Headers:
```
Authorization: Bearer {token}
Content-Type: application/json
```

Request:
```json
{
  "name": "Kaos Premium",
  "description": "Kaos 100% cotton berkualitas tinggi",
  "price": 89000,
  "stock": 50,
  "image_url": "https://example.com/kaos.jpg",
  "category": "T-shirt",
  "size": "M",
  "color": "Hitam"
}
```

Required Fields:
- `name`: Product name
- `price`: Product price (in Rupiah)
- `stock`: Available stock

Optional Fields:
- `description`: Product description
- `image_url`: Product image URL
- `category`: Product category
- `size`: Product size
- `color`: Product color

Success Response (201):
```json
{
  "message": "Product created successfully",
  "product": {
    "id": 1,
    "name": "Kaos Premium",
    "description": "Kaos 100% cotton berkualitas tinggi",
    "price": 89000,
    "stock": 50,
    "image_url": "https://example.com/kaos.jpg",
    "category": "T-shirt",
    "size": "M",
    "color": "Hitam",
    "user_id": 1,
    "created_at": "2024-03-31T10:00:00Z",
    "updated_at": "2024-03-31T10:00:00Z"
  }
}
```

Error Responses:
```json
// 400 - Missing fields
{
  "error": "Missing required fields"
}

// 401 - No token
{
  "error": "No token provided"
}
```

---

### Update Product

**PUT** `/products/:id`

Update existing product. **Requires authentication**.

Headers:
```
Authorization: Bearer {token}
Content-Type: application/json
```

Parameters:
- `id` (required): Product ID

Request:
```json
{
  "name": "Kaos Premium Baru",
  "price": 99000,
  "stock": 45,
  "color": "Putih"
}
```

Success Response (200):
```json
{
  "message": "Product updated successfully",
  "product": {
    "id": 1,
    "name": "Kaos Premium Baru",
    "price": 99000,
    "stock": 45,
    "color": "Putih",
    ...
  }
}
```

Error Responses:
```json
// 404 - Product not found
{
  "error": "Product not found"
}

// 403 - Not authorized
{
  "error": "Not authorized to update this product"
}
```

---

### Delete Product

**DELETE** `/products/:id`

Delete product. **Requires authentication**.

Headers:
```
Authorization: Bearer {token}
```

Parameters:
- `id` (required): Product ID

Example:
```
DELETE /products/1
```

Success Response (200):
```json
{
  "message": "Product deleted successfully"
}
```

Error Responses:
```json
// 404 - Product not found
{
  "error": "Product not found"
}

// 403 - Not authorized
{
  "error": "Not authorized to delete this product"
}
```

---

## Error Responses

All error responses follow this format:

```json
{
  "error": "Error message describing what went wrong"
}
```

Common HTTP Status Codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request (missing fields, validation error)
- `401` - Unauthorized (no token or invalid token)
- `403` - Forbidden (not authorized to perform action)
- `404` - Not Found (resource doesn't exist)
- `500` - Internal Server Error

---

## Rate Limiting

(Optional) Production setup bisa include rate limiting:
- Auth endpoints: 5 requests per minute per IP
- Product endpoints: 30 requests per minute per IP

---

## Example Requests

### cURL

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "full_name": "John Doe",
    "email": "john@example.com",
    "password": "securepassword123"
  }'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "securepassword123"
  }'

# Get products
curl http://localhost:5000/api/products

# Create product (with token)
curl -X POST http://localhost:5000/api/products \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Kaos Premium",
    "price": 89000,
    "stock": 50,
    "category": "T-shirt"
  }'
```

### JavaScript (Axios)

```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api'
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Get products
const products = await api.get('/products');

// Create product
const product = await api.post('/products', {
  name: 'Kaos Premium',
  price: 89000,
  stock: 50
});
```

---

## Changelog

### v1.0.0 (2024-03-31)
- Initial API release
- Auth: Register, Login, Verify
- Products: CRUD operations
- Categories: T-shirt, Pants, Dress, Jackets, Accessories
