import { Injectable } from '@nestjs/common';
import { Observable, Subject } from 'rxjs';
import { SsePayload } from './interfaces/sse-payload.interface';

@Injectable()
export class SseService {
  private streams = new Map<string, Subject<SsePayload>>();
  private multiStreams = new Map<string, Map<string, Subject<SsePayload>>>();

  constructor() {}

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

  emitToCompanyUsers(companyId: string, data: any, event?: string) {
    const streamUsers = this.multiStreams.get(companyId);
    if (streamUsers) {
      streamUsers.forEach((streamUser) => {
        streamUser?.next({ event, data });
      });
    }
  }

  disconnect(userId: string) {
    this.streams.get(userId)?.complete();
    this.streams.delete(userId);
  }
}
