import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient) {}
  stats() { return this.http.get<any>('/api/v1/stats'); }
  patients() { return this.http.get<any[]>('/api/v1/patients'); }
  devices() { return this.http.get<any[]>('/api/v1/devices'); }
  alerts() { return this.http.get<any[]>('/api/v1/alerts'); }
  ack(id: string) { return this.http.post(`/api/v1/alerts/${id}/ack`, {}); }
  aiAnalyze(kind: string) {
    return this.http.post<any>('/api/v1/ai/analyze', { kind, inputLabel: `demo-${kind}` });
  }
  aiJobs() { return this.http.get<any[]>('/api/v1/ai/jobs'); }
  deviceCmd(id: string, action: string) {
    return this.http.post(`/api/v1/devices/${encodeURIComponent(id)}/cmd`, { action });
  }
}
