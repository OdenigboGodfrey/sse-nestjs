import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Observable, Subject } from 'rxjs';
import { SsePayload } from './interfaces/sse-payload.interface';
import Redis from 'ioredis';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class SseService implements OnModuleInit, OnModuleDestroy {
  private streams = new Map<string, Subject<SsePayload>>();
  private multiStreams = new Map<string, Map<string, Subject<SsePayload>>>();
  private redisPub: Redis;
  private redisSub: Redis;
  private useRedis: boolean;

  constructor(private config: ConfigService) {
    const host = this.config.get<string>('REDIS_HOST');
    const port = this.config.get<number>('REDIS_PORT');

    this.redisSub = new Redis({
      host,
      port,
      maxRetriesPerRequest: null, // Recommended for Pub/Sub
      enableReadyCheck: false, // Prevents the "Ready Check" command from firing
    });
    this.redisPub = new Redis({ host, port });

    this.redisPub.on('error', (err) => console.error('Redis Pub Error', err));
    this.redisSub.on('error', (err) => console.error('Redis Sub Error', err));
    this.useRedis = this.config.get('USE_REDIS', 'false') === 'true';
  }

  async onModuleInit() {
    if (this.useRedis) {
      // Subscribe to the "sse-events" channel
      await this.redisSub.subscribe('sse-events');
      this.redisSub.on('message', (channel, message) => {
        if (channel === 'sse-events') {
          console.log('processing sse-event', message);
          const parsed = JSON.parse(message) as {
            companyId: string;
            event?: string;
            data: any;
          };
          this.emitLocal(parsed.companyId, parsed.data, parsed.event);
        }
      });
    }
  }

  onModuleDestroy() {
    if (this.useRedis) {
      this.redisPub.disconnect();
      this.redisSub.disconnect();
    }
  }

  connect(companyId: string, email: string): Observable<SsePayload> {
    let companyStreams = this.multiStreams.get(companyId);

    if (!companyStreams) {
      companyStreams = new Map<string, Subject<SsePayload>>();
      this.multiStreams.set(companyId, companyStreams);
    }

    let userStream = companyStreams.get(email);
    if (!userStream) {
      userStream = new Subject<SsePayload>();
      companyStreams.set(email, userStream);
    }

    return userStream.asObservable();
  }

  emitToUser(companyId: string, userId: string, data: any, event?: string) {
    const streamUser = this.multiStreams.get(companyId)?.get(userId);

    if (streamUser) {
      streamUser?.next({ event, data });
    }
  }

  async emitToCompanyUsers(companyId: string, data: any, event?: string) {
    if (this.useRedis) {
      // Publish to Redis so all instances receive it
      console.log('publishing sse-event', data);
      await this.redisPub.publish(
        'sse-events',
        JSON.stringify({ companyId, data, event }),
      );
    } else {
      this.emitLocal(companyId, data, event);
    }
  }

  async emitLocal(companyId, data, event) {
    // Handle broadcast to all local valid users in this instance
    const streamUsers = this.multiStreams.get(companyId);
    if (streamUsers) {
      streamUsers.forEach((streamUser) => {
        streamUser?.next({ event, data });
      });
    }
  }

  disconnect(email: string) {
    this.streams.get(email)?.complete();
    this.streams.delete(email);
  }

  disconnectCompany(companyId: string, email: string) {
    const companyStreams = this.multiStreams.get(companyId);
    const userStream = companyStreams?.get(email);
    if (userStream) {
      userStream.complete();
      companyStreams.delete(email);
    }
    if (companyStreams?.size === 0) {
      this.multiStreams.delete(companyId);
    }
  }
}
