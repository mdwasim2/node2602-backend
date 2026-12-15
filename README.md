🛒 E-Commerce Platform – Backend

A secure, scalable, and robust E-Commerce backend built using Node.js, Express.js, MongoDB, and Redis.

The backend provides Redis-based Stateful Authentication, Role-Based Access Control (RBAC), comprehensive CRUD operations, product and category management, merchant management, and order processing.

🚀 Project Overview

This project is designed to provide a complete backend solution for a multi-vendor E-Commerce platform.

The application follows a modular architecture and industry-standard security practices.

Node.js & Express.js: RESTful API development.
MongoDB & Mongoose: Database management and data persistence.
Redis: Server-side session storage and management.
Express-session: Stateful authentication.
bcrypt: Secure password hashing.
Nodemailer: Email notifications and verification.

The application uses stateful authentication instead of stateless JWT authentication. User sessions are stored and validated on the server using Redis.

✨ Key Features
1. Stateful Authentication with Redis

Secure authentication using Redis-based server-side session management.

User Registration

Register with Name, Email, Password, and Profile Photo.
Email and password validation.
Password hashing using bcrypt.
Store user information in MongoDB.
Profile photo upload using local storage or Cloudinary.
Email verification.

User Login

Login using Email and Password.
Verify credentials using bcrypt.
Create a server-side session.
Store session information in Redis.
Use HTTP-only cookies for session identification.
Validate sessions on protected routes.

Session Management

Redis-based session storage.
Configurable session expiration.
Automatic session cleanup.
Secure logout and session destruction.
Multiple device session management.
Session regeneration after login.
Session revocation when necessary.
2. Role-Based Access Control (RBAC)

The platform supports three different user roles.

Role	Permissions
Admin	Full platform management, user management, merchant approval, product management, category management, and order management.
Merchant	Manage own products, manage own inventory, view and process their orders, and manage store information.
User	Browse products, manage profile, add products to cart, place orders, and manage personal orders.

Admin Permissions

Manage all users.
Create, update, and delete users.
Approve or reject merchant applications.
Manage all products.
Manage all categories.
View and manage all orders.
Monitor merchant activities.
Manage platform settings.

Merchant Permissions

Apply for merchant registration.
Manage merchant profile and store information.
Create products.
Retrieve own products.
Update own products.
Delete own products.
Manage product images.
Manage product pricing and discounts.
Manage stock availability.
View own store orders.
Update order processing status.
View merchant sales information.

User Permissions

Register and login.
Browse active products.
Search and filter products.
View product details.
Manage shopping cart.
Place orders.
View personal order history.
Manage personal profile.
Update password.
3. Product Management (CRUD)

Product management is available to Admin and approved Merchants.

Product Fields

Product Name
Slug
Multiple Product Photos
Description
Price
Discount
Stock Status (In Stock / Out of Stock)
Product Status (Active / Inactive)
Categories
Merchant ID

Operations

Create products.
Retrieve all products.
Retrieve single product details.
Update products.
Delete products.
Search products.
Filter by category.
Filter by price.
Filter by stock status.
Filter by merchant.
Pagination and sorting.

Merchants can only modify products belonging to their own stores. Admins can manage all products.

4. Category Management (CRUD)

Category management is controlled by Admin.

Create categories.
Retrieve all categories.
Retrieve single category.
Update categories.
Delete categories.
Manage category names and slugs.
Organize products by categories.
Activate or deactivate categories.
5. Merchant Management

A dedicated merchant management system for multi-vendor functionality.

Merchant registration and application.
Merchant profile management.
Store name and description.
Store logo and banner.
Merchant approval and rejection by Admin.
Merchant account activation and deactivation.
Merchant product management.
Merchant order management.
Merchant sales reporting.

Merchant Status

Pending
Approved
Rejected
Suspended

Only approved and active merchants can publish products and manage their stores.

6. Order Management

Complete order management for customers, merchants, and administrators.

Order Features

Create orders.
Retrieve order details.
View personal order history.
Admin can view all orders.
Merchants can view orders containing their products.
Update order status.
Filter orders by date.
Track order information.
Manage customer information.
Calculate order totals and discounts.

Order Status

Pending
Confirmed
Processing
Shipped
Delivered
Cancelled
Returned

Order ownership and merchant permissions must be validated before allowing order updates.

7. Shopping Cart Management
Add products to cart.
Retrieve cart items.
Update product quantities.
Remove products from cart.
Clear shopping cart.
Calculate subtotal and discounts.
Validate product stock before checkout.
8. User Management
Retrieve user profile.
Update user information.
Update profile photo.
Change password.
Delete user account.
Manage user status.
Admin can manage all users.
9. Email Notifications

Using Nodemailer:

Registration confirmation.
Email verification.
Password reset.
Merchant application notifications.
Merchant approval notifications.
Order confirmation.
Order status updates.
🛠️ Technology Stack
Backend
Node.js
Express.js
JavaScript / TypeScript
Database
MongoDB
Mongoose
Redis
Authentication & Security
Express-session
connect-redis
bcrypt / bcryptjs
Role-Based Access Control (RBAC)
HTTP-only Cookies
CSRF Protection
Additional Packages
Nodemailer
Multer
Cloudinary
Express Validator
CORS
Helmet
Express Rate Limit
dotenv
🏗️ Authentication Architecture

The application implements Stateful Authentication using Express-session and Redis.

text
                 CLIENT
                    |
                    |
              Login Request
                    |
                    v
              EXPRESS SERVER
                    |
                    v
             Validate Credentials
                    |
                    v
               MongoDB User
                    |
                    v
              bcrypt Compare
                    |
                    v
             Create Session
                    |
                    v
                REDIS
                    |
             Store Session Data
                    |
                    v
          HTTP-only Session Cookie
                    |
                    v
                  CLIENT

Authentication Flow

1. Registration

User submits registration information.
Backend validates the information.
Password is hashed using bcrypt.
User information is stored in MongoDB.
Email verification can be sent.

2. Login

User submits email and password.
Backend verifies credentials.
Existing session is regenerated.
New session is created.
Session data is stored in Redis.
Session ID is sent through an HTTP-only cookie.

3. Authentication Middleware

Client sends the session cookie with requests.
Express-session identifies the session.
Redis retrieves the stored session.
Backend validates the session.
User role and account status are checked.
Authorized requests proceed to the controller.

4. Authorization

Admin can access administrative resources.
Merchant can access only authorized merchant resources.
User can access personal resources.
Unauthorized access is rejected.

5. Logout

User requests logout.
Server destroys the active session.
Redis session data is removed.
Session cookie is cleared.
⚙️ Installation & Setup
Prerequisites

Make sure you have installed:

Node.js (v18 or later)
npm or yarn
MongoDB
Redis
Git
1. Clone Repository
bash
git clone <your-repository-url>
cd ecommerce-platform

2. Install Dependencies
bash
npm install

3. Install Required Packages
bash
npm install express mongoose dotenv cors
npm install redis express-session connect-redis
npm install bcryptjs
npm install nodemailer multer cloudinary
npm install express-validator
npm install helmet express-rate-limit


Development dependency:

bash
npm install --save-dev nodemon

4. Environment Variables

Create a .env file.

env
PORT=5000
NODE_ENV=development

MONGO_URI=your_mongodb_connection_string

REDIS_URL=redis://localhost:6379

SESSION_SECRET=your_long_random_session_secret
SESSION_MAX_AGE=3600000

CLIENT_URL=http://localhost:3000

EMAIL_USER=your_email
EMAIL_PASS=your_email_app_password

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

5. Start Redis
bash
redis-server


Check Redis connection:

bash
redis-cli ping


Expected output:

text
PONG

6. Start Backend Server
bash
npm run dev


Backend URL:

text
http://localhost:5000

🔗 API Endpoints

Base URL:

text
http://localhost:5000/api

Authentication APIs
Method	Endpoint	Description
POST	/auth/register	Register user
POST	/auth/login	Login
GET	/auth/me	Get current user
POST	/auth/logout	Destroy session
POST	/auth/verify-email	Verify email
POST	/auth/forgot-password	Request password reset
POST	/auth/reset-password	Reset password
User APIs
Method	Endpoint	Access
GET	/users/me	User
PUT	/users/me	User
PUT	/users/change-password	User
GET	/users	Admin
GET	/users/:id	Admin
DELETE	/users/:id	Admin
Merchant APIs
Method	Endpoint	Access
POST	/merchants/apply	User
GET	/merchants/me	Merchant
PUT	/merchants/me	Merchant
GET	/merchants	Admin
GET	/merchants/:id	Admin
PATCH	/merchants/:id/approve	Admin
PATCH	/merchants/:id/reject	Admin
PATCH	/merchants/:id/suspend	Admin
Product APIs
Method	Endpoint	Access
POST	/products	Admin / Merchant
GET	/products	Public
GET	/products/:id	Public
PUT	/products/:id	Admin / Owner Merchant
DELETE	/products/:id	Admin / Owner Merchant
GET	/products/my-products	Merchant
Category APIs
Method	Endpoint	Access
POST	/categories	Admin
GET	/categories	Public
GET	/categories/:id	Public
PUT	/categories/:id	Admin
DELETE	/categories/:id	Admin
Cart APIs
Method	Endpoint	Access
POST	/cart	User
GET	/cart	User
PUT	/cart/:itemId	User
DELETE	/cart/:itemId	User
DELETE	/cart	User
Order APIs
Method	Endpoint	Access
POST	/orders	User
GET	/orders/my-orders	User
GET	/orders	Admin
GET	/orders/merchant-orders	Merchant
GET	/orders/:id	Authorized User
PATCH	/orders/:id/status	Admin / Authorized Merchant
GET	/orders/filter	Admin

Note: These endpoints define the proposed API design. Actual routes and permissions should match the backend implementation.

🔒 Security Best Practices
Use Redis for centralized session management.
Store passwords using bcrypt hashing.
Use HTTP-only cookies for session identifiers.
Enable Secure cookies in production.
Configure appropriate SameSite policies.
Implement CSRF protection.
Regenerate sessions after authentication.
Destroy sessions on logout.
Validate user roles and permissions on every protected request.
Ensure merchants can only manage their own products and orders.
Never trust client-submitted prices or discount calculations.
Validate product stock during checkout.
Use Helmet for HTTP security headers.
Implement rate limiting on authentication endpoints.
Validate and sanitize incoming requests.
Configure CORS with trusted origins.
Keep MongoDB and Redis credentials in environment variables.
Restrict direct Redis network access.
Never use Express MemoryStore in production.
🧪 API Testing

Use Postman to test all backend endpoints.

Recommended testing workflow:

Register a new User.
Register a Merchant account.
Login as Admin and approve the Merchant.
Login as Merchant.
Create and manage products.
Login as User.
Browse products and add items to cart.
Place an order.
Verify merchant order access.
Update order status.
Verify Admin permissions.
Logout and verify session destruction.
Test expired and unauthorized sessions.
🔮 Future Improvements
Multiple device session management.
Session revocation from all devices.
Advanced merchant analytics.
Merchant commission management.
Payment gateway integration.
Product reviews and ratings.
Inventory management.
Coupon and discount management.
Wishlist functionality.
Real-time order tracking.
Advanced search and filtering.
API documentation using Swagger.
Two-factor authentication.
👨‍💻 Author

Your Name

GitHub: Your GitHub Profile
📄 License

This project is developed for educational and practical purposes. You are free to modify and extend it according to your requirements.

⭐ If you find this project useful, don't forget to give it a star!