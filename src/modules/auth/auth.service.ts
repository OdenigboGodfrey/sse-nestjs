import { Inject, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthDTO } from './dtos/auth.dto';
import { ResponseDTO } from './../../shared/dto/response.dto';
import { randomUUID } from 'crypto';
import { jwtConstants } from './constants';
import { UserDTO } from './dtos/users.dto';

@Injectable()
export class AuthService {
  constructor(@Inject('JwtService') private readonly jwtService: JwtService) {}

  private users: UserDTO[] = [
    new UserDTO({
      email: 'test@cone.com',
      password: 'test',
      companyId: 'company-one',
      name: 'test user one',
    }),
    new UserDTO({
      email: 'test2@cone.com',
      password: 'test',
      companyId: 'company-one',
      name: 'test user two',
    }),
    new UserDTO({
      email: 'test3@ctwo.com',
      password: 'test',
      companyId: 'company-two',
      name: 'test user three',
    }),
    new UserDTO({
      email: 'test4@ctwo.com',
      password: 'test',
      companyId: 'company-two',
      name: 'test user four',
    }),
  ];

  async generateToken(payload: AuthDTO): Promise<ResponseDTO<string>> {
    const response = new ResponseDTO<string>();

    const JWT_EXPIRY = process.env.JWT_EXPIRY;
    const JWT_SECRET = jwtConstants.getSecret();

    try {
      if (!payload.email || !payload.password) {
        response.status = false;
        response.message = 'Email and password are required';
        response.code = 400;
        return response;
      }

      const user = this.users.find(
        (u) => u.email == payload.email && u.password == payload.password,
      );
      if (!user) {
        response.status = false;
        response.message = 'Invalid credentials';
        response.code = 401;
        return response;
      }

      const token = this.jwtService.sign(
        {
          sub: randomUUID(),
          email: payload.email,
          companyId: user.companyId,
          name: user.name,
        },
        {
          expiresIn: JWT_EXPIRY,
          secret: JWT_SECRET,
        },
      );

      response.status = true;
      response.data = token;
      response.message = 'Login successful';
      response.code = 200;
    } catch (e) {
      console.error(e);
      response.code = 500;
      response.message = 'Something went wrong, please try again later';
    }
    return response;
  }
}
