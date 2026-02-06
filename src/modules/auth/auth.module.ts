import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtService } from '@nestjs/jwt';
import { JwtStrategy } from './jwt.strategy';

@Module({
  controllers: [AuthController],
  providers: [
    AuthService,
    {
      provide: 'JwtService',
      useClass: JwtService,
    },
    JwtStrategy,
  ],
})
export class AuthModule {}
