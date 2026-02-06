import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './modules/auth/auth.module';
import { SseModule } from './modules/sse/sse.module';
import { ConfigModule } from '@nestjs/config';
import { JwtStrategy } from './modules/auth/jwt.strategy';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { jwtConstants } from './modules/auth/constants';
import { CacheModule } from '@nestjs/cache-manager';
import { redisStore } from 'cache-manager-redis-yet';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    CacheModule.registerAsync({
      isGlobal: true,
      // global: true,
      useFactory: async () => ({
        ttl: (process.env.REDIS_CACHE_TTL as any as number) * 60 || undefined,
        store: await redisStore({
          ttl: (process.env.REDIS_CACHE_TTL as any as number) * 60 || undefined,
          socket: {
            host: `${process.env.REDIS_HOST || 'localhost'}`,
            port: (process.env.REDIS_PORT as any as number) || 6379,
          },
          username: process.env.REDIS_USERNAME ?? undefined,
          password: process.env.REDIS_PASSWORD ?? undefined,
        }),
        tls:
          process.env.REDIS_TLS_ENABLED === 'true'
            ? {
                rejectUnauthorized: false,
              }
            : undefined,
      }),
    }),
    JwtModule.register({
      secret: jwtConstants.getSecret(),
      signOptions: { expiresIn: '6000s' },
      global: true,
    }),
    AuthModule,
    SseModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    JwtStrategy,
    {
      provide: 'JwtService',
      useClass: JwtService,
    },
  ],
})
export class AppModule {}
