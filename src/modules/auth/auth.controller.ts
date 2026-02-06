import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import {
  ApiConsumes,
  ApiOperation,
  ApiProduces,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AuthDTO } from './dtos/auth.dto';
import { ResponseDTO } from './../../shared/dto/response.dto';

@Controller('auth')
@ApiTags('auth')
export class AuthController {
  constructor(private readonly service: AuthService) {}

  @ApiOperation({
    description: 'Login a user',
  })
  @ApiProduces('json')
  @ApiConsumes('application/json')
  @ApiResponse({
    type: String,
  })
  @Post('/login')
  @HttpCode(200)
  async login(@Body() payload: AuthDTO): Promise<ResponseDTO<string>> {
    const result = await this.service.generateToken(payload);
    if (!result.status) {
      return result.getResponse();
    }

    return result.getResponse();
  }
}
