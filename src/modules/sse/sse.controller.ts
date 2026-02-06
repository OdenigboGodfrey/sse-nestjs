import { Body, Controller, Post, Req, Sse, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { delay, finalize, map, merge, Observable, of } from 'rxjs';
import { SseJwtGuard } from '../auth/sse.guard';
import { Request } from 'express';
import { SseService } from './sse.service';
import {
  EmitToCompanyUsersPayload,
  EmitToUserPayload,
} from './dtos/emit-payload.dto';
import { MessageEvent } from './interfaces/sse-payload.interface';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ResponseDTO } from './../../shared/dto/response.dto';

@Controller('sse')
@ApiTags('sse')
export class SseController {
  constructor(private readonly service: SseService) {}

  @ApiOperation({
    description: 'connect sse',
  })
  @UseGuards(SseJwtGuard)
  @Sse('connect')
  connect(@Req() req: Request): Observable<MessageEvent> {
    const userId = String(req['user'].email);
    const companyId = String(req['user'].companyId);

    // Initial connection event
    const initialEvent = of({
      data: { userId, tick: Date.now() },
      type: 'connected',
    }).pipe(delay(200));

    // Subscribe to updates
    const eventUpdates = this.service.connect(companyId, userId).pipe(
      map(
        (payload): MessageEvent => ({
          data: payload.data,
          type: payload.event,
        }),
      ),
    );

    return merge(initialEvent, eventUpdates).pipe(
      finalize(() => {
        // Disconnect on close
        this.service.disconnectCompany(companyId, userId);
      }),
    );
  }

  @Post('push-to-user')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  pushToUser(@Body() body: EmitToUserPayload) {
    this.service.emitToUser(body.userId, body.payload, body.event);
    return new ResponseDTO({
      status: true,
      code: 200,
      message: 'ok',
    }).getResponse();
  }

  @Post('push-to-company')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  pushToCompany(@Body() body: EmitToCompanyUsersPayload) {
    this.service.emitToCompanyUsers(body.companyId, body.payload, body.event);
    return new ResponseDTO({
      status: true,
      code: 200,
      message: 'ok',
    }).getResponse();
  }
}
