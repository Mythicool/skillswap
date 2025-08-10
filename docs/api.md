# Skill Swap Economy API Documentation

## Base URL
- Development: `http://localhost:3001/api`
- Production: `https://api.skillswap.com/api`

## Authentication
All authenticated endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer <firebase_token>
```

## Endpoints

### Authentication
- `POST /auth/login` - Login user
- `POST /auth/register` - Register new user
- `POST /auth/refresh` - Refresh token

### Users
- `GET /users/profile` - Get current user profile
- `PUT /users/profile` - Update user profile
- `GET /users/:id` - Get user by ID
- `POST /users/avatar` - Upload user avatar

### Skills & Offers
- `GET /offers` - List skill offers (with filters)
- `POST /offers` - Create new skill offer
- `GET /offers/:id` - Get offer details
- `PUT /offers/:id` - Update offer
- `DELETE /offers/:id` - Delete offer

### AI Matchmaker
- `POST /matchmaker/find-matches` - Find skill matches
- `GET /matchmaker/recommendations` - Get personalized recommendations

### Transactions & Credits
- `GET /wallet` - Get user wallet balance
- `POST /wallet/buy-credits` - Purchase credits
- `POST /transactions` - Create new transaction
- `GET /transactions` - List user transactions
- `PUT /transactions/:id/complete` - Complete transaction

### Reviews
- `POST /reviews` - Create review
- `GET /reviews/user/:id` - Get user reviews
- `PUT /reviews/:id` - Update review

### Premium Features
- `POST /subscription/create` - Create subscription
- `POST /subscription/cancel` - Cancel subscription
- `GET /subscription/status` - Get subscription status

## Response Format

All API responses follow this format:

```json
{
  "success": true,
  "data": {},
  "message": "Success message",
  "timestamp": "2023-08-10T12:00:00Z"
}
```

Error responses:
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Error description"
  },
  "timestamp": "2023-08-10T12:00:00Z"
}
```

## Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error
