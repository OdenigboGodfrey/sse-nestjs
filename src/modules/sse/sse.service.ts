import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Observable, Subject } from 'rxjs';
import { SsePayload } from './interfaces/sse-payload.interface';
import Redis from 'ioredis';

@Injectable()
export class SseService implements OnModuleInit, OnModuleDestroy {
  private streams = new Map<string, Subject<SsePayload>>();
  private multiStreams = new Map<string, Map<string, Subject<SsePayload>>>();
  private redisPub: Redis;
  private redisSub: Redis;

  constructor() {
    const REDIS_URL = process.env.REDIS_HOST + process.env.REDIS_PORT;
    this.redisPub = new Redis(REDIS_URL);
    this.redisSub = new Redis(REDIS_URL);
  }

  async onModuleInit() {
    // Subscribe to the "sse-events" channel
    await this.redisSub.subscribe('sse-events');
    this.redisSub.on('message', (channel, message) => {
      if (channel === 'sse-events') {
        const parsed = JSON.parse(message) as {
          companyId: string;
          email: string;
          event?: string;
          data: any;
        };
        this.emitToCompanyUsers(parsed.companyId, parsed.data, parsed.event);
      }
    });
  }

  onModuleDestroy() {
    this.redisPub.disconnect();
    this.redisSub.disconnect();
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
    // Publish to Redis so all instances receive it
    await this.redisPub.publish(
      'sse-events',
      JSON.stringify({ companyId, data, event }),
    );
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
