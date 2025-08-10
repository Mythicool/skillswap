# Skill Swap Economy

A platform for trading skills directly between users, powered by AI-driven skill matching and a credit-based economy.

## Features

- **Direct Skill Trading**: Users can offer and request skills directly
- **AI Skill Matchmaker**: Intelligent matching based on skill embeddings and user preferences
- **Credit System**: Flexible economy for non-reciprocal trades
- **Premium Features**: Enhanced filters and boosts for subscribers
- **Multi-platform**: Web and mobile applications

## Tech Stack

- **Frontend Web**: Next.js + TypeScript + TailwindCSS
- **Mobile**: React Native (Expo)
- **Backend**: Node.js + TypeScript + NestJS
- **Database**: PostgreSQL + Prisma ORM
- **AI**: OpenAI API + Vector embeddings
- **Payments**: Stripe
- **Auth**: Firebase Auth
- **Storage**: AWS S3
- **Hosting**: Vercel (web), AWS ECS (backend), Expo EAS (mobile)

## Project Structure

```
skillswap/
├── apps/
│   ├── web/          # Next.js web application
│   ├── mobile/       # React Native mobile app
│   └── backend/      # NestJS API server
├── packages/
│   └── shared/       # Shared types and utilities
├── infra/            # Infrastructure as code
└── docs/             # Documentation
```

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL
- Redis (for caching)

### Installation

1. Clone the repository
2. Install dependencies: `npm install`
3. Set up environment variables (see `.env.example` files)
4. Run database migrations: `npm run db:migrate`
5. Start development servers: `npm run dev`

## Development

- `npm run dev` - Start all development servers
- `npm run build` - Build all applications
- `npm run test` - Run all tests
- `npm run lint` - Lint all code

## License

MIT License - see LICENSE file for details
