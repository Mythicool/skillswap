import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { OffersModule } from './offers/offers.module';
import { MatchmakerModule } from './matchmaker/matchmaker.module';
import { TransactionsModule } from './transactions/transactions.module';
import { ReviewsModule } from './reviews/reviews.module';
import { SubscriptionModule } from './subscription/subscription.module';
import { WalletModule } from './wallet/wallet.module';
import { EmbeddingsModule } from './embeddings/embeddings.module';
import { PaymentsModule } from './payments/payments.module';
import { UploadsModule } from './uploads/uploads.module';
import { HealthModule } from './health/health.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),
    ThrottlerModule.forRoot({
      ttl: 60000, // 1 minute
      limit: 100, // 100 requests per minute
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    OffersModule,
    MatchmakerModule,
    TransactionsModule,
    ReviewsModule,
    SubscriptionModule,
    WalletModule,
    EmbeddingsModule,
    PaymentsModule,
    UploadsModule,
    HealthModule,
  ],
})
export class AppModule {}
