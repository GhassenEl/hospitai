import { Component, OnInit } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { ApiService } from '../core/api.service';

@Component({
  standalone: true,
  imports: [NgFor, NgIf],
  template: `
    <h1>Devices IoT</h1>
    <p class="muted">ESP32 / STM32 via MQTT · hospitai/iot/+/telemetry</p>
    <div class="card">
      <table>
        <thead><tr><th>Device</th><th>Type</th><th>Salle</th><th>Patient</th><th>Statut</th><th></th></tr></thead>
        <tbody>
          <tr *ngFor="let d of devices">
            <td>{{ d.deviceId }}</td>
            <td>{{ d.type }}</td>
            <td>{{ d.room }}</td>
            <td>{{ d.patientCode }}</td>
            <td><span class="badge" [class.critical]="d.status==='alert'" [class.stable]="d.status==='online'">{{ d.status }}</span></td>
            <td><button class="btn ghost" (click)="ping(d)">Ping MQTT</button></td>
          </tr>
        </tbody>
      </table>
    </div>
    <p class="muted" *ngIf="msg">{{ msg }}</p>
  `,
})
export class DevicesPage implements OnInit {
  devices: any[] = [];
  msg = '';
  constructor(private api: ApiService) {}
  ngOnInit() {
    this.api.devices().subscribe((d) => (this.devices = d));
  }
  ping(d: any) {
    this.api.deviceCmd(d.deviceId, 'ping').subscribe((r: any) => {
      this.msg = r.published ? `Commande publiée → ${d.deviceId}` : 'MQTT non connecté (commande locale enregistrée)';
    });
  }
}
