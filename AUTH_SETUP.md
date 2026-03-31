# Authentication Setup - Toko Pakaian

Panduan setup sistem authentication dengan JWT dan bcryptjs.

## Overview

Aplikasi menggunakan:
- **JWT (JSON Web Tokens)** untuk session management
- **bcryptjs** untuk password hashing
- **Supabase PostgreSQL** untuk data storage

## Database Schema untuk Users

```sql
CREATE TABLE users (
  id bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  email text UNIQUE NOT NULL,
  password text NOT NULL,
  full_name text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE INDEX users_email_idx ON users(email);
```

## Backend Authentication Flow

### 1. Register Endpoint

**POST** `/api/auth/register`

Request:
```json
{
  "full_name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword123"
}
```

Flow:
1. Receive user data dan password
2. Hash password dengan bcryptjs (10 rounds)
3. Check if email already exists
4. Insert user ke database
5. Return success message

### 2. Login Endpoint

**POST** `/api/auth/login`

Request:
```json
{
  "email": "john@example.com",
  "password": "securepassword123"
}
```

Flow:
1. Find user by email
2. Compare password dengan stored hash
3. Generate JWT token
4. Return token dan user data

Output:
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "john@example.com",
    "full_name": "John Doe"
  }
}
```

### 3. Verify Token Endpoint

**POST** `/api/auth/verify`

Headers:
```
Authorization: Bearer {token}
```

Response:
```json
{
  "message": "Token valid",
  "user": {
    "id": 1,
    "email": "john@example.com"
  }
}
```

## JWT Configuration

File: `backend/.env`

```
JWT_SECRET=your_secret_key_min_32_characters_long_here
JWT_EXPIRE=86400  # 24 hours in seconds
```

## Password Security

### Hashing Algorithm: bcryptjs

- **Rounds**: 10 (default)
- **Cost**: ~200ms per hash
- **Security**: Resistant to GPU attacks

Example:
```javascript
import bcrypt from 'bcryptjs';

// Hash password
const hashedPassword = await bcrypt.hash(password, 10);

// Compare password
const isValid = await bcrypt.compare(password, hashedPassword);
```

## Frontend Authentication Flow

### 1. Register Component

```javascript
const handleRegister = async (fullName, email, password) => {
  const response = await axios.post('/api/auth/register', {
    full_name: fullName,
    email,
    password
  });
  
  // Auto login after register
  const loginResponse = await axios.post('/api/auth/login', {
    email,
    password
  });
  
  localStorage.setItem('token', loginResponse.data.token);
  localStorage.setItem('user', JSON.stringify(loginResponse.data.user));
};
```

### 2. Login Component

```javascript
const handleLogin = async (email, password) => {
  const response = await axios.post('/api/auth/login', {
    email,
    password
  });
  
  localStorage.setItem('token', response.data.token);
  localStorage.setItem('user', JSON.stringify(response.data.user));
};
```

### 3. Protected Routes

```javascript
// Check if user logged in
const token = localStorage.getItem('token');
if (!token) {
  navigate('/login');
}

// Send token untuk authenticated requests
const config = {
  headers: {
    Authorization: `Bearer ${token}`
  }
};

axios.post('/api/products', productData, config);
```

## Security Best Practices

### 1. Password Requirements

Implementasi di frontend:
- Minimum 8 characters
- Mix of uppercase, lowercase, numbers
- Special characters optional

```javascript
const isValidPassword = (password) => {
  return password.length >= 8 &&
         /[A-Z]/.test(password) &&
         /[a-z]/.test(password) &&
         /[0-9]/.test(password);
};
```

### 2. Token Management

- Store JWT di localStorage (untuk demo)
- Untuk production: gunakan httpOnly cookies
- Add token refresh mechanism
- Clear token saat logout

```javascript
// Logout
localStorage.removeItem('token');
localStorage.removeItem('user');
```

### 3. HTTPS Enforcement

Production:
```javascript
// Redirect HTTP to HTTPS
if (window.location.protocol !== 'https:') {
  window.location.href = 'https:' + window.location.href.substring(5);
}
```

## Error Handling

### Invalid Email Format
```json
{
  "error": "Invalid email format"
}
```

### Email Already Exists
```json
{
  "error": "Email already registered"
}
```

### Wrong Password
```json
{
  "error": "Invalid email or password"
}
```

### Invalid Token
```json
{
  "error": "Invalid token"
}
```

## Testing Authentication

### Unit Test Example

```javascript
import { describe, it, expect } from 'vitest';
import bcrypt from 'bcryptjs';

describe('Authentication', () => {
  it('should hash password correctly', async () => {
    const password = 'testPassword123';
    const hashed = await bcrypt.hash(password, 10);
    const isValid = await bcrypt.compare(password, hashed);
    expect(isValid).toBe(true);
  });

  it('should fail with wrong password', async () => {
    const password = 'testPassword123';
    const hashed = await bcrypt.hash(password, 10);
    const isValid = await bcrypt.compare('wrongPassword', hashed);
    expect(isValid).toBe(false);
  });
});
```

## Production Checklist

- [ ] JWT_SECRET minimum 32 characters
- [ ] HTTPS enforced
- [ ] Password validation implemented
- [ ] Rate limiting on auth endpoints
- [ ] Error messages don't leak info
- [ ] Tokens have expiration
- [ ] httpOnly cookies for JWT (recommended)
- [ ] CSRF protection enabled
- [ ] SQL injection prevention (using parameterized queries)

## Troubleshooting

**"Invalid token" error**
- Token expired: logout dan login ulang
- Wrong secret: check JWT_SECRET di .env
- Token format wrong: should have 3 parts separated by dots

**"Email already registered"**
- Use different email
- Check di Supabase if email exists
- Reset database jika needed

**"Password hashing failed"**
- Make sure bcryptjs installed
- Check error message lebih detail
- Verify password string valid

## Resources

- [bcryptjs Documentation](https://www.npmjs.com/package/bcryptjs)
- [JWT.io](https://jwt.io/)
- [OWASP Password Storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
