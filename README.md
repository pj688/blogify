# Blogify - Node.js & Express Blog Application

A full-stack blog application built with Node.js, Express, MongoDB (Mongoose), and EJS templating.

## Features

- **User Authentication:** Secure signup and signin using custom password hashing (salt + HMAC SHA-256) and JWT tokens stored in HTTP-only cookies.
- **Article Publishing:** Create articles with titles, formatted content, and cover image uploads (powered by Multer).
- **Article Management:** Authors or Admins can delete their articles, automatically cleaning up associated comments and uploaded files.
- **Interactive Comments:** Registered users can post comments on articles and delete their own comments.
- **Responsive UI:** Modern, clean responsive design styled with Bootstrap 5.
- **Security & Route Protection:** Protected routes ensuring unauthenticated users cannot post or crash backend handlers.

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v16 or higher)
- [MongoDB](https://www.mongodb.com/) (running locally or MongoDB Atlas URI)

### Installation

1. Clone or navigate to the repository:
   ```bash
   cd "PROJ - BLOG APPLICATION"
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables:
   Copy `.env.example` to `.env` and fill in your values:
   ```env
   PORT=8000
   MONGO_URL=mongodb://localhost:27017/blogify
   JWT_SECRET=your_jwt_secret_here
   ```

4. Start MongoDB service (if running locally):
   ```bash
   mongod
   ```

5. Run the application:
   ```bash
   # Development mode with auto-reload
   npm run dev

   # Production mode
   npm start
   ```

6. Open your browser and visit: `http://localhost:8000`

## Project Structure

```
├── middlewares/
│   └── authentication.js     # Token verification and route guard middlewares
├── models/
│   ├── blog.js               # Blog schema and model
│   ├── comment.js            # Comment schema and model
│   └── user.js               # User schema, password hashing & auth methods
├── public/
│   ├── images/               # Default static images/avatars
│   └── uploads/              # Uploaded blog cover images
├── routes/
│   ├── blog.js               # Blog CRUD & comment routes
│   └── user.js               # Authentication (signup, signin, logout) routes
├── services/
│   └── authentication.js     # JWT creation and validation
├── views/
│   ├── partials/             # Reusable EJS headers, navbars, and scripts
│   ├── addBlog.ejs           # Article creation page
│   ├── blog.ejs              # Single article & comments view
│   ├── home.ejs              # Article listing feed
│   ├── signin.ejs            # Sign in form
│   └── signup.ejs            # Registration form
├── .env                      # Local environment variables (git-ignored)
├── .env.example              # Sample environment template
├── .gitignore                # Git ignore rules
├── index.js                  # Main server entry point
└── package.json              # Project dependencies and scripts
```
