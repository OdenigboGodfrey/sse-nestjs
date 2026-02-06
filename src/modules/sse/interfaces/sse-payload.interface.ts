export interface SsePayload {
  event?: string;
  data: any;
}

export interface StreamPayload {
  userId: number;
  tick: number;
  message: string;
}

export interface MessageEvent {
  data: string | object;
  id?: string;
  type?: string;
  retry?: number;
}
