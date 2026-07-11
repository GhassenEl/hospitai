import { Component, OnInit } from '@angular/core';
import { NgFor, NgIf, DatePipe } from '@angular/common';
import { ApiService } from '../core/api.service';

@Component({
  standalone: true,
  imports: [NgFor, NgIf, DatePipe],
  template: `
    <h1>Tableau de bord</h1>
    <p class="muted">Patients · IoT · alertes · mode {{ stats?.mode || '…' }}</p>
    <div class="grid" *ngIf="stats">
      <div class="card"><div class="muted">Patients</div><div class="kpi">{{ stats.patients }}</div></div>
      <div class="card"><div class="muted">Critiques</div><div class="kpi danger">{{ stats.critical }}</div></div>
      <div class="card"><div class="muted">IoT online</div><div class="kpi">{{ stats.devicesOnline }}</div></div>
      <div class="card"><div class="muted">Alertes ouvertes</div><div class="kpi warn">{{ stats.openAlerts }}</div></div>
    </div>
    <div class="card" style="margin-top:1rem">
      <h2>Alertes récentes</h2>
      <table>
        <thead><tr><th>Sévérité</th><th>Message</th><th>Patient</th><th></th></tr></thead>
        <tbody>
          <tr *ngFor="let a of alerts">
            <td><span class="badge" [class.critical]="a.severity==='critical'" [class.warning]="a.severity!=='critical'">{{ a.severity }}</span></td>
            <td>{{ a.message }}</td>
            <td>{{ a.patientCode || '—' }}</td>
            <td>
              <button class="btn ghost" *ngIf="!a.acknowledged" (click)="ack(a)">Ack</button>
              <span class="muted" *ngIf="a.acknowledged">OK</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  `,
  styles: [`
    h1 { margin: 0 0 .25rem; }
    h2 { margin: 0 0 .75rem; font-size: 1.05rem; }
    .kpi { font-size: 2rem; font-weight: 800; margin-top: .25rem; }
    .kpi.danger { color: #fca5a5; }
    .kpi.warn { color: #fcd34d; }
  `],
})
export class DashboardPage implements OnInit {
  stats: any;
  alerts: any[] = [];
  constructor(private api: ApiService) {}
  ngOnInit() {
    this.api.stats().subscribe((s) => (this.stats = s));
    this.api.alerts().subscribe((a) => (this.alerts = a));
  }
  ack(a: any) {
    this.api.ack(a._id).subscribe(() => {
      a.acknowledged = true;
      if (this.stats) this.stats.openAlerts = Math.max(0, (this.stats.openAlerts || 1) - 1);
    });
  }
}
