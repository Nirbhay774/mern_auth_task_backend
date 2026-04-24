# Backend

This is the Express backend API for the user authentication app. It handles registration, login, password management, profile image upload, and user data.

## Tech Stack

- Node.js
- Express
- MongoDB with Mongoose
- JSON Web Token authentication
- bcrypt

## Setup

Install dependencies:

```bash
npm install
```

Create a `.env` file in the backend folder:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

Start the server:

```bash
npm run dev
```

For production:

```bash
npm start
```

The API will run at:

```text
http://localhost:5000
```

## API Routes

- `POST /api/register` - register a new user
- `POST /api/login` - login user
- `POST /api/forgot-password` - request password reset
- `POST /api/reset-password` - reset password
- `POST /api/change-password` - change password, requires token
- `POST /api/upload-profile-image` - upload profile image, requires token
- `GET /api/me` - get current user, requires token
- `GET /api/users` - get all users, requires token
- `PATCH /api/users/:id` - update user, requires token

## Notes

The frontend expects this backend to be available at `http://localhost:5000/api`.
