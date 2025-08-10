# Deployment Guide

## Prerequisites

- Docker and Docker Compose
- Node.js 18+ (for local development)
- PostgreSQL 15+ (for production)
- Redis (for caching)
- AWS S3 bucket (for file uploads)
- Stripe account (for payments)
- Firebase project (for authentication)

## Environment Variables

### Backend (.env)
```bash
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/skillswap"

# JWT
JWT_SECRET="your-super-secret-jwt-key"

# Firebase Admin
FIREBASE_PROJECT_ID="your-firebase-project-id"
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL="firebase-adminsdk-xxx@your-project.iam.gserviceaccount.com"

# OpenAI (optional)
OPENAI_API_KEY="sk-..."

# Stripe
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

# AWS S3
AWS_REGION="us-east-1"
AWS_ACCESS_KEY_ID="AKIA..."
AWS_SECRET_ACCESS_KEY="..."
AWS_S3_BUCKET="skillswap-uploads"

# Redis (optional)
REDIS_URL="redis://localhost:6379"
```

### Web Frontend (.env.local)
```bash
# API
NEXT_PUBLIC_API_URL="http://localhost:3001"
NEXT_PUBLIC_WEB_URL="http://localhost:3000"

# Firebase
NEXT_PUBLIC_FIREBASE_API_KEY="..."
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="your-project.firebaseapp.com"
NEXT_PUBLIC_FIREBASE_PROJECT_ID="your-project"
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET="your-project.appspot.com"
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID="..."
NEXT_PUBLIC_FIREBASE_APP_ID="..."

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."
```

### Mobile App (app.json extra)
```json
{
  "expo": {
    "extra": {
      "apiUrl": "https://api.skillswap.com",
      "firebaseApiKey": "...",
      "firebaseAuthDomain": "your-project.firebaseapp.com",
      "firebaseProjectId": "your-project",
      "firebaseStorageBucket": "your-project.appspot.com",
      "firebaseMessagingSenderId": "...",
      "firebaseAppId": "..."
    }
  }
}
```

## Local Development

### Using Docker Compose
```bash
# Clone the repository
git clone <repository-url>
cd skillswap

# Copy environment files
cp apps/backend/.env.example apps/backend/.env
cp apps/web/.env.example apps/web/.env.local

# Edit environment files with your values
# ...

# Start all services
docker-compose up -d

# Run database migrations
docker-compose exec backend npx prisma migrate deploy

# Seed the database (optional)
docker-compose exec backend npx prisma db seed
```

### Manual Setup
```bash
# Backend
cd apps/backend
npm install
npx prisma generate
npx prisma migrate deploy
npm run start:dev

# Web Frontend
cd apps/web
npm install
npm run dev

# Mobile App
cd apps/mobile
npm install
npx expo start
```

## Production Deployment

### Docker Deployment
```bash
# Build and deploy
docker-compose -f docker-compose.prod.yml up -d

# Run migrations
docker-compose exec backend npx prisma migrate deploy
```

### AWS ECS/Fargate
1. Build and push Docker images to ECR
2. Create ECS task definitions
3. Set up Application Load Balancer
4. Configure RDS PostgreSQL instance
5. Set up ElastiCache Redis cluster
6. Deploy using ECS service

### Kubernetes
```bash
# Apply Kubernetes manifests
kubectl apply -f k8s/

# Check deployment status
kubectl get pods
kubectl get services
```

### Vercel (Web Frontend)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
cd apps/web
vercel --prod
```

### Expo EAS (Mobile App)
```bash
# Install EAS CLI
npm install -g @expo/eas-cli

# Configure EAS
cd apps/mobile
eas build:configure

# Build for production
eas build --platform all

# Submit to app stores
eas submit --platform all
```

## Database Migrations

### Development
```bash
# Create new migration
npx prisma migrate dev --name migration_name

# Reset database
npx prisma migrate reset
```

### Production
```bash
# Deploy migrations
npx prisma migrate deploy

# Generate Prisma client
npx prisma generate
```

## Monitoring and Logging

### Health Checks
- Backend: `GET /api/health`
- Web: `GET /health`

### Logging
- Use structured logging with Winston
- Centralize logs with ELK stack or CloudWatch
- Monitor error rates and performance metrics

### Metrics
- Application metrics with Prometheus
- Database monitoring with pg_stat_statements
- Redis monitoring with redis-cli info

## Security Considerations

1. **Environment Variables**: Never commit secrets to version control
2. **HTTPS**: Always use HTTPS in production
3. **CORS**: Configure CORS properly for your domains
4. **Rate Limiting**: Implement rate limiting on API endpoints
5. **Input Validation**: Validate all user inputs
6. **Database Security**: Use connection pooling and prepared statements
7. **File Uploads**: Validate file types and sizes
8. **Authentication**: Use Firebase Auth with proper token validation

## Backup and Recovery

### Database Backups
```bash
# Create backup
pg_dump $DATABASE_URL > backup.sql

# Restore backup
psql $DATABASE_URL < backup.sql
```

### File Storage Backups
- Enable S3 versioning
- Set up cross-region replication
- Regular backup verification

## Scaling

### Horizontal Scaling
- Use load balancers for multiple backend instances
- Implement Redis for session storage
- Use CDN for static assets

### Database Scaling
- Read replicas for read-heavy workloads
- Connection pooling with PgBouncer
- Database sharding for large datasets

### Caching
- Redis for application caching
- CDN for static content
- Browser caching for API responses
