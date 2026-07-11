import { Component, OnInit } from '@angular/core';
import { NgFor, NgIf, JsonPipe } from '@angular/common';
import { ApiService } from '../core/api.service';

@Component({
  standalone: true,
  imports: [NgFor, NgIf, JsonPipe],
  template: `
    <h1>Vision IA</h1>
    <p class="muted">Python FastAPI · TensorFlow / YOLO (simulation pédagogique)</p>
    <div class="row">
      <button class="btn" (click)="run('xray')">Radio thorax (TF)</button>
      <button class="btn ghost" (click)="run('ppe')">EPI (YOLO)</button>
      <button class="btn ghost" (click)="run('fall')">Chute (YOLO)</button>
    </div>
    <div class="card" *ngIf="last" style="margin-top:1rem">
      <h2>Dernier résultat</h2>
      <pre>{{ last | json }}</pre>
    </div>
    <div class="card" style="margin-top:1rem">
      <h2>Jobs</h2>
      <table>
        <thead><tr><th>Kind</th><th>Status</th><th>Label</th><th>Confiance</th></tr></thead>
        <tbody>
          <tr *ngFor="let j of jobs">
            <td>{{ j.kind }}</td>
            <td>{{ j.status }}</td>
            <td>{{ j.result?.label || '—' }}</td>
            <td>{{ j.result?.confidence || '—' }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  `,
  styles: [`
    .row { display: flex; flex-wrap: wrap; gap: .55rem; }
    pre { white-space: pre-wrap; font-size: .85rem; margin: 0; }
    h2 { margin: 0 0 .6rem; font-size: 1rem; }
  `],
})
export class AiPage implements OnInit {
  jobs: any[] = [];
  last: any = null;
  constructor(private api: ApiService) {}
  ngOnInit() { this.reload(); }
  run(kind: string) {
    this.api.aiAnalyze(kind).subscribe((r) => {
      this.last = r;
      this.reload();
    });
  }
  reload() {
    this.api.aiJobs().subscribe((j) => (this.jobs = j));
  }
}
