# 🛍️ ShopSphere — Full Stack E-Commerce Platform

A modern, full-stack e-commerce web application built with React, Node.js, Express.js, and MongoDB. ShopSphere provides a complete online shopping experience with secure authentication, product management, order processing, and an admin dashboard.

## 🚀 Features

### 👤 User Features
- User registration and login
- Email verification using OTP
- Forgot password and password reset
- Product browsing and search
- Product details with image gallery
- Shopping cart management
- Wishlist management
- Secure checkout
- Cash on Delivery (COD)
- Order history and order details
- Product reviews and ratings
- User profile management

### 🛠️ Admin Features
- Admin dashboard
- Product creation, editing, and deletion
- Product image uploads using Cloudinary
- Category management
- Order management
- Order status updates
- Admin-only protected routes

### 🔐 Security
- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control
- Email OTP verification
- Input validation using Zod
- Rate limiting
- Helmet security headers
- Protected API routes

## 💻 Tech Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend |
| Vite | Frontend build tool |
| Node.js | Backend runtime |
| Express.js | REST API |
| MongoDB | Database |
| Mongoose | ODM |
| JWT | Authentication |
| Cloudinary | Image storage |
| Multer | File uploads |
| Zod | Data validation |
| Axios | API requests |
| CSS | User interface |

## 📁 Project Structure

```text
shopsphere/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── scripts/
│   │   ├── utils/
│   │   └── validators/
│   └── tests/
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── api/
│       ├── assets/
│       ├── components/
│       ├── pages/
│       └── services/
│
├── .gitignore
└── package.json
```

## ⚙️ Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/AbdullahKhan-cmd/shopsphere.git
cd shopsphere
```

### 2. Install dependencies

```bash
npm install
npm run frontend -- install
npm run backend -- install
```

### 3. Configure environment variables

Create a `.env` file inside the `backend` directory.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

EMAIL_USER=your_email
EMAIL_APP_PASSWORD=your_email_app_password

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Never upload real credentials or `.env` files to GitHub.

### 4. Run the application

Start the backend:

```bash
npm run backend -- dev
```

Start the frontend in another terminal:

```bash
npm run frontend -- dev
```

Frontend: `http://localhost:5173`

Backend: `http://localhost:5000`

## 🧪 Testing

Run backend tests:

```bash
npm run backend -- test
```

## 🔗 Repository

GitHub: https://github.com/AbdullahKhan-cmd/shopsphere

## 👨‍💻 Developer

**Abdullah Khan**

Software Engineer | Full Stack Developer

GitHub: [AbdullahKhan-cmd](https://github.com/AbdullahKhan-cmd)

---

⭐ If you find this project interesting, consider giving it a star!