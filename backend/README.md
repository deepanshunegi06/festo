# Passport Backend - Phase 1

Event ticketing platform backend - MVP foundation with authentication, onboarding, and profile management.

## Project Structure

```
backend/
├── src/
│   ├── modules/
│   │   ├── auth/                 # Authentication module (signup, login, OTP, Google OAuth)
│   │   ├── users/                # User profile management
│   │   ├── onboarding/           # Onboarding flow
│   │   └── uploads/              # Cloudinary avatar uploads
│   ├── middleware/               # Express middleware
│   ├── utils/                    # Utilities (JWT, OTP, validation, response)
│   ├── config/                   # Configuration
│   ├── lib/                      # Database and external services
│   └── server.ts                 # Main Express server
├── prisma/
│   └── schema.prisma             # Database schema
├── package.json
├── tsconfig.json
└── .env
```

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT + Refresh Tokens
- **Email**: Resend
- **OAuth**: Google
- **File Storage**: Cloudinary
- **Validation**: Zod
- **Password Hashing**: bcryptjs

## Prerequisites

1. **Node.js** (v18+)
2. **PostgreSQL** (local or cloud instance)
3. **npm** or **yarn**

### Required API Keys

- Resend API Key (https://resend.com)
- Google OAuth credentials (Google Cloud Console)
- Cloudinary account (https://cloudinary.com)

## Setup Instructions

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Setup Environment Variables

Copy `.env.example` to `.env` and fill in your credentials:

```bash
cp .env.example .env
```

Update the following in `.env`:

```
DATABASE_URL="postgresql://user:password@localhost:5432/passport_db"
JWT_SECRET="your-super-secret-key"
JWT_REFRESH_SECRET="your-super-secret-refresh-key"
RESEND_API_KEY="re_your_api_key"
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"
```

### 3. Setup PostgreSQL

**Option A: Local PostgreSQL**

```bash
# Create database
createdb passport_db

# Or using psql
psql -U postgres -c "CREATE DATABASE passport_db;"
```

**Option B: Docker Compose**

```bash
# Start PostgreSQL in Docker
docker run --name passport-db \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=passport_db \
  -p 5432:5432 \
  -d postgres:15
```

### 4. Run Prisma Migrations

```bash
npm run prisma:migrate
```

This will:
- Create all tables
- Setup indexes
- Seed initial data (if configured)

### 5. Start Development Server

```bash
npm run dev
```

Server will start on `http://localhost:3000`

Check health:
```bash
curl http://localhost:3000/api/health
```

## API Endpoints

### Authentication

**POST /api/auth/signup**
```json
{
  "email": "user@example.com",
  "password": "securepassword",
  "confirmPassword": "securepassword",
  "name": "John Doe"
}
```

**POST /api/auth/login**
```json
{
  "email": "user@example.com",
  "password": "securepassword"
}
```

**POST /api/auth/verify-otp**
```json
{
  "email": "user@example.com",
  "code": "123456"
}
```

**POST /api/auth/resend-otp**
```json
{
  "email": "user@example.com"
}
```

**POST /api/auth/refresh**
```json
{
  "refreshToken": "your-refresh-token"
}
```

**POST /api/auth/google**
```json
{
  "googleId": "google-id-from-client",
  "email": "user@gmail.com",
  "name": "John Doe"
}
```

**POST /api/auth/logout** (Protected)

### Users/Profile

**GET /api/users/profile** (Protected)

**PUT /api/users/profile** (Protected)
```json
{
  "username": "johndoe",
  "college": "IIT Delhi",
  "graduationYear": 2025,
  "phone": "+919999999999"
}
```

**POST /api/users/complete-onboarding** (Protected)

### Uploads

**POST /api/uploads/avatar** (Protected - multipart/form-data)
- Field name: `avatar`
- Supported formats: JPG, PNG, WebP
- Max size: 5MB

**DELETE /api/uploads/avatar** (Protected)

## Authentication Flow

### Manual Signup

1. User submits signup form with email, password, name
2. Backend hashes password and creates user
3. OTP is generated and sent via Resend email
4. User verifies OTP
5. Account is activated and user is logged in
6. Access token and refresh token are returned

### Login

1. User provides email and password
2. Credentials are verified
3. Access token and refresh token are generated
4. Refresh token is stored in database
5. Both tokens are returned (refresh token in HTTP-only cookie)

### Google OAuth

1. User clicks "Continue with Google"
2. Frontend handles Google sign-in
3. Frontend sends googleId, email, name to `/api/auth/google`
4. Backend finds or creates user
5. Tokens are generated and returned

### Token Refresh

1. Frontend sends refresh token to `/api/auth/refresh`
2. Backend validates refresh token
3. New access token is generated
4. Old refresh token is invalidated (token rotation ready)

## Database Schema

### User Model

```prisma
- id: Unique identifier (CUID)
- email: User email (unique)
- password: Hashed password (nullable for OAuth)
- name: User full name
- username: Display name (optional, unique)
- avatar: Cloudinary image URL (optional)
- college: College name (optional)
- graduationYear: Year of graduation (optional)
- phone: Phone number (optional)
- emailVerified: Email verification status
- googleId: Google OAuth ID (optional, unique)
- onboardingCompleted: Onboarding status
- createdAt: Account creation timestamp
- updatedAt: Last update timestamp
```

### EmailVerificationOTP Model

```prisma
- id: Unique identifier
- userId: Reference to User
- email: Email to verify
- code: 6-digit OTP
- expiresAt: OTP expiration time
- createdAt: Creation timestamp
```

### RefreshToken Model

```prisma
- id: Unique identifier
- userId: Reference to User
- token: JWT refresh token
- expiresAt: Token expiration time
- createdAt: Creation timestamp
```

## Development Commands

```bash
# Start dev server with hot reload
npm run dev

# Build TypeScript
npm run build

# Run built server
npm start

# Generate Prisma client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate

# Open Prisma Studio (visual database manager)
npm run prisma:studio

# Lint code
npm run lint

# Format code
npm run format
```

## Architecture Notes

### Modular Structure

Each module (`auth`, `users`, `uploads`) is self-contained with:
- Controller (request handling)
- Service (business logic)
- Routes (API endpoints)

### Separation of Concerns

- **Controllers**: HTTP request/response handling
- **Services**: Business logic and database operations
- **Middleware**: Request validation, authentication, error handling
- **Utils**: Shared utilities (JWT, OTP, validation)
- **Config**: Centralized configuration

### Scalability Ready

- Prisma indexes for query optimization
- Service-based architecture allows easy testing
- Module structure allows feature expansion
- Middleware pattern supports new cross-cutting concerns

## Security Considerations

- ✅ Passwords hashed with bcryptjs (10 rounds)
- ✅ JWT tokens with short expiry
- ✅ Refresh token rotation pattern implemented
- ✅ OTP expiration (default: 10 minutes)
- ✅ OTP resend cooldown (default: 60 seconds)
- ✅ HTTP-only cookies for sensitive data
- ✅ CORS configured for frontend domain only
- ✅ Rate limiting on API endpoints
- ✅ Helmet for security headers
- ✅ Input validation with Zod

## What's NOT Included Yet (Phase 2+)

This is Phase 1 foundation. Future phases will add:

- Events management (create, read, update, delete)
- Ticket booking system
- Payment integration (Stripe/Razorpay)
- Event search and filtering
- Admin dashboard
- Workspace/organizer features
- QR code generation and validation
- WebSocket for real-time updates
- Email notifications
- Analytics

## Troubleshooting

### Database Connection Error

```
Error: connect ECONNREFUSED 127.0.0.1:5432
```

**Solution**: Ensure PostgreSQL is running:
```bash
# Check if running
psql -l

# Start PostgreSQL (macOS)
brew services start postgresql

# Start PostgreSQL (Linux)
sudo systemctl start postgresql

# Or use Docker
docker start passport-db
```

### Prisma Client Error

```
Error: Node-OpenSSL
```

**Solution**: Regenerate Prisma client:
```bash
npm run prisma:generate
```

### Port Already in Use

```
Error: listen EADDRINUSE :::3000
```

**Solution**: Change PORT in .env or kill process:
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Or change port
PORT=3001 npm run dev
```

## Next Steps

1. ✅ Frontend and backend are restructured
2. ✅ Phase 1 backend is setup with auth, profiles, uploads
3. 🚀 Test all APIs locally
4. 📱 Integrate frontend with backend
5. 🔐 Add email notifications (Resend)
6. 🎨 Customize onboarding flow
7. 🚀 Deploy to production

## Support

For issues or questions:
1. Check error logs in console
2. Review `.env` configuration
3. Ensure PostgreSQL is running
4. Check Prisma Studio: `npm run prisma:studio`
5. Review API responses for validation errors

## License

Private - Passport Event Ticketing Platform
