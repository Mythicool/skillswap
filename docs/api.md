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
- `POST /users/skills` - Add user skill
- `PUT /users/skills/:skillId` - Update user skill
- `DELETE /users/skills/:skillId` - Delete user skill

### Skills & Offers
- `GET /offers` - List skill offers (with filters)
- `GET /offers/my-offers` - Get current user offers
- `GET /offers/:id` - Get offer details
- `POST /offers` - Create new skill offer
- `PUT /offers/:id` - Update offer
- `DELETE /offers/:id` - Delete offer

### AI Matchmaker
- `POST /matchmaker/find-matches` - Find skill matches
- `GET /matchmaker/recommendations` - Get personalized recommendations

### Transactions & Credits
- `GET /wallet` - Get user wallet balance
- `GET /wallet/history` - Get credit transaction history
- `POST /wallet/buy-credits` - Purchase credits
- `GET /transactions` - List user transactions
- `GET /transactions/:id` - Get transaction details
- `POST /transactions` - Create new transaction
- `PUT /transactions/:id/status` - Update transaction status

### Reviews
- `POST /reviews` - Create review
- `GET /reviews/user/:id` - Get user reviews

### Premium Features
- `GET /subscription/status` - Get subscription status
- `POST /subscription/create` - Create subscription

### Payments
- `POST /payments/create-payment-intent` - Create payment intent for credit purchase
- `POST /payments/confirm-payment` - Confirm payment and add credits
- `POST /payments/create-subscription` - Create premium subscription
- `POST /payments/cancel-subscription` - Cancel premium subscription
- `POST /payments/webhook` - Stripe webhook endpoint

### File Uploads
- `POST /uploads/presigned-url` - Generate presigned URL for file upload
- `POST /uploads/avatar` - Upload user avatar
- `POST /uploads/document` - Upload document file
- `POST /uploads/download-url` - Generate presigned URL for file download
- `DELETE /uploads/:fileKey` - Delete uploaded file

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
