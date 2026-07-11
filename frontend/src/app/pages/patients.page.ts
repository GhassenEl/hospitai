import { Component, OnInit } from '@angular/core';
import { NgFor, NgClass } from '@angular/common';
import { ApiService } from '../core/api.service';

@Component({
  standalone: true,
  imports: [NgFor, NgClass],
  template: `
    <h1>Patients</h1>
    <p class="muted">Dossiers + constantes vitales IoT</p>
    <div class="card">
      <table>
        <thead>
          <tr><th>Code</th><th>Nom</th><th>Chambre</th><th>Statut</th><th>FC</th><th>SpO2</th><th>Temp</th></tr>
        </thead>
        <tbody>
          <tr *ngFor="let p of patients">
            <td>{{ p.code }}</td>
            <td>{{ p.firstName }} {{ p.lastName }}</td>
            <td>{{ p.room }}/{{ p.bed }}</td>
            <td><span class="badge" [ngClass]="p.status">{{ p.status }}</span></td>
            <td>{{ p.vitalsLatest?.heartRate || '—' }}</td>
            <td>{{ p.vitalsLatest?.spo2 || '—' }}%</td>
            <td>{{ p.vitalsLatest?.temperature || '—' }}°C</td>
          </tr>
        </tbody>
      </table>
    </div>
  `,
})
export class PatientsPage implements OnInit {
  patients: any[] = [];
  constructor(private api: ApiService) {}
  ngOnInit() {
    this.api.patients().subscribe((p) => (this.patients = p));
  }
}
