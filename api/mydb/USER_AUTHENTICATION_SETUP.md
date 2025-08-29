# 🔐 User Authentication System Setup Guide

This guide will help you set up the complete user authentication system for the Nepal Tourism Platform.

## 🎯 What's Been Added

### **Backend API (Flask)**
- ✅ **User Model** (`api/models/user.py`) - Complete user data model with authentication
- ✅ **Authentication Routes** (`api/routes/auth.py`) - Login, signup, profile management
- ✅ **Database Schema** - Users table with favorites, bookings, activity log
- ✅ **JWT Authentication** - Secure token-based authentication
- ✅ **Password Security** - Bcrypt hashing and validation
- ✅ **User Profile Management** - Full CRUD operations

### **Frontend (Next.js/React)**
- ✅ **User Login/Signup Pages** - Professional authentication UI
- ✅ **AuthContext** - Global authentication state management
- ✅ **Header Component** - Dual auth support (users + service providers)
- ✅ **User Dashboard Pages** - Profile, bookings, favorites
- ✅ **API Integration** - Real endpoints connected to frontend

## 🚀 Setup Instructions

### **Step 1: Database Setup**

1. **Make sure MySQL is running** and you can access your `tourism_db` database

2. **Run the user authentication setup script:**
   ```bash
   cd api
   mysql -u root -p tourism_db < setup_user_authentication.sql
   ```

3. **Verify tables were created:**
   ```bash
   mysql -u root -p tourism_db -e "SHOW TABLES LIKE '%user%';"
   ```
   
   You should see:
   - `users`
   - `user_favorites` 
   - `user_bookings`
   - `user_activity_log`

### **Step 2: Backend API Setup**

1. **Install any missing Python dependencies:**
   ```bash
   cd api
   pip install PyJWT python-dotenv
   ```

2. **Update your `.env` file to include JWT secret:**
   ```env
   JWT_SECRET=your-super-secret-jwt-key-change-in-production-make-it-long-and-random
   DATABASE_URL=mysql+pymysql://root:@localhost/tourism_db
   FLASK_ENV=development
   ```

3. **Restart your Flask API server:**
   ```bash
   cd api
   python app.py
   ```

### **Step 3: Test API Endpoints**

**Test user registration:**
```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "Test",
    "last_name": "User", 
    "email": "test@example.com",
    "password": "password123",
    "country": "Nepal"
  }'
```

**Test user login:**
```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### **Step 4: Frontend Setup**

1. **Make sure your Next.js app is running:**
   ```bash
   npm run dev
   ```

2. **Test the authentication flow:**
   - Visit `http://localhost:3000`
   - Click "Sign Up" in the header
   - Create a new account
   - Try logging in and out
   - Check profile, bookings, and favorites pages

## 🔑 API Endpoints

### **Authentication**
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login user  
- `GET /api/v1/auth/profile` - Get user profile (requires token)
- `PUT /api/v1/auth/profile` - Update user profile (requires token)
- `POST /api/v1/auth/change-password` - Change password (requires token)
- `POST /api/v1/auth/logout` - Logout user (requires token)
- `POST /api/v1/auth/verify-token` - Verify JWT token
- `GET /api/v1/auth/users` - Get all users (admin)

### **Service Provider Authentication (Already Existing)**
- `POST /api/v1/service-providers/register` - Register service provider
- `POST /api/v1/service-providers/login` - Login service provider

## 🧪 Test Users

The setup script creates these test users (password: `password123`):

| Email | Name | Country |
|-------|------|---------|
| john.doe@example.com | John Doe | United States |
| jane.smith@example.com | Jane Smith | Canada |
| raj.patel@example.com | Raj Patel | India |
| emma.wilson@example.com | Emma Wilson | United Kingdom |
| hans.mueller@example.com | Hans Mueller | Germany |

## 🔧 Troubleshooting

### **Database Issues**
- **"Table already exists"**: This is normal - the script uses `CREATE TABLE IF NOT EXISTS`
- **"Access denied"**: Check your MySQL credentials in `.env`
- **"Database doesn't exist"**: Create the database first: `CREATE DATABASE tourism_db;`

### **API Issues**
- **"Module not found"**: Run `pip install -r requirements.txt` in the api folder
- **"JWT decode error"**: Make sure `JWT_SECRET` is set in your `.env` file
- **"CORS errors"**: The API is configured to allow requests from `localhost:3000` and `localhost:3001`

### **Frontend Issues**
- **"Network error"**: Make sure the Flask API is running on `localhost:5000`
- **"Token invalid"**: Clear localStorage and try logging in again
- **"Page not found"**: Make sure you're on the correct URL paths

## 🎨 Frontend Pages

### **Authentication Pages**
- `/auth/login` - User login page
- `/auth/signup` - User registration page
- `/admin/login` - Service provider login (existing)
- `/admin/signup` - Service provider registration (existing)

### **User Dashboard Pages**
- `/profile` - User profile management
- `/bookings` - User's booking history and management
- `/favorites` - User's saved places and experiences

## 🔐 Security Features

- **Password Hashing**: Bcrypt with salt rounds
- **JWT Tokens**: 30-day expiration for users, 7-day for service providers
- **Input Validation**: Email format, password strength, required fields
- **SQL Injection Protection**: SQLAlchemy ORM with parameterized queries
- **CORS Protection**: Configured allowed origins
- **Token Verification**: Middleware for protected routes

## 🚀 Next Steps

1. **Email Verification**: Add email confirmation flow
2. **Password Reset**: Implement forgot password functionality  
3. **Social Login**: Integrate Google/Facebook OAuth
4. **Two-Factor Auth**: Add 2FA for enhanced security
5. **Rate Limiting**: Prevent brute force attacks
6. **Admin Panel**: Create user management interface

## 🎯 Production Checklist

Before deploying:
- [ ] Change `JWT_SECRET` to a strong, random value
- [ ] Update `CORS_ORIGINS` to your production domain
- [ ] Enable HTTPS for all authentication endpoints
- [ ] Set up proper error logging and monitoring
- [ ] Configure database backups
- [ ] Set up rate limiting on authentication endpoints
- [ ] Review and test all security measures

---

🎉 **Your Nepal Tourism Platform now has a complete, professional user authentication system!** Users can sign up, log in, manage their profiles, track bookings, and save favorites, while service providers have their separate authentication system. The dual authentication approach provides the perfect foundation for your tourism marketplace! 🏔️
