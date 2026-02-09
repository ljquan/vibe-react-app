export interface ApiLog {
  id: string;
  timestamp: number;
  method: string;
  url: string;
  requestBody?: unknown;
  responseStatus?: number;
  responseBody?: unknown;
  error?: string;
  duration?: number;
}

type LogListener = (logs: ApiLog[]) => void;

class RequestLoggerService {
  private logs: ApiLog[] = [];
  private listeners: LogListener[] = [];
  private maxLogs = 100;

  constructor() {
    // Load from localStorage if needed, but for now in-memory is fine for a session
  }

  startRequest(method: string, url: string, body?: unknown): string {
    const id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    const log: ApiLog = {
      id,
      timestamp: Date.now(),
      method,
      url,
      requestBody: body,
    };
    this.logs.unshift(log); // Add to beginning
    if (this.logs.length > this.maxLogs) {
      this.logs.pop();
    }
    this.notifyListeners();
    return id;
  }

  completeRequest(id: string, status: number, body?: unknown) {
    const log = this.logs.find((l) => l.id === id);
    if (log) {
      log.responseStatus = status;
      log.responseBody = body;
      log.duration = Date.now() - log.timestamp;
      this.notifyListeners();
    }
  }

  failRequest(id: string, error: unknown, status?: number) {
    const log = this.logs.find((l) => l.id === id);
    if (log) {
      log.responseStatus = status ?? log.responseStatus ?? 0;
      log.error = error instanceof Error ? error.message : String(error);
      log.duration = Date.now() - log.timestamp;
      this.notifyListeners();
    }
  }

  getLogs() {
    return this.logs;
  }

  clearLogs() {
    this.logs = [];
    this.notifyListeners();
  }

  subscribe(listener: LogListener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notifyListeners() {
    this.listeners.forEach((l) => l(this.logs));
  }
}

export const requestLogger = new RequestLoggerService();
