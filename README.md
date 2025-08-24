# Features
Product Catalog: Browse products with variants and categories

Shopping Cart: Guest-first cart management with token-based sessions

Promo Codes: Percentage or fixed discounts with validity windows

Order Management: Complete checkout and order processing

Input Validation: Comprehensive validation using Zod

Security: Helmet, CORS, rate limiting, and data sanitization

Error Handling: Consistent error responses and logging

# Installation
Clone the repository

git clone <your-repo-url>
cd ecommerce-backend
Install dependencies

npm install
Set up environment variables
Create a .env file in the root directory:

env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ecommerce
DB_USER=your_db_user
DB_PASS=your_db_password
JWT_SECRET=your_jwt_secret_key
Start the server


# Development
npx nodemon index.js

# Production
npm start
🗄️ Database Setup
The application uses MongoDB. Make sure MongoDB is running on your system:

bash
# Start MongoDB (Ubuntu/Debian)
sudo systemctl start mongod

# Start MongoDB (macOS with Homebrew)
brew services start mongodb-community
📚 API Documentation

# Base URL
http://localhost:5000/api/v1

# Authentication
Some endpoints require JWT authentication. Include the token in the header:
