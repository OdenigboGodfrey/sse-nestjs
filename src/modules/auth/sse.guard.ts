import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { ResponseDTO } from '../../shared/dto/response.dto';
import { jwtConstants } from './constants';

@Injectable()
export class SseJwtGuard implements CanActivate {
  constructor(private jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request>();

    const token = req.query.token as string;
    if (!token) {
      throw new UnauthorizedException(
        new ResponseDTO<any>({
          status: false,
          code: 401,
          message: 'Access token is missing.',
        }),
      );
    }

    try {
      const payload = await this.jwtService.verifyAsync(token, {
        secret: jwtConstants.getSecret(),
      });
      req['user'] = payload; // attach user to request
      return true;
    } catch (e) {
      console.error(e);
      throw new UnauthorizedException(
        new ResponseDTO<any>({
          status: false,
          code: 401,
          message: 'Unauthorized. Access token is invalid.',
        }),
      );
    }
  }
}
