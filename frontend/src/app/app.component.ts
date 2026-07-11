import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { NgIf } from '@angular/common';
import { AuthService } from './core/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, NgIf],
  template: `
    <div class="shell" *ngIf="auth.user(); else bare">
      <aside class="side">
        <div class="brand">HospitAI</div>
        <p class="muted small">{{ auth.user()?.name }} · {{ auth.user()?.role }}</p>
        <nav>
          <a routerLink="/">Tableau de bord</a>
          <a routerLink="/patients">Patients</a>
          <a routerLink="/devices">IoT MQTT</a>
          <a routerLink="/ai">Vision IA</a>
        </nav>
        <button class="btn ghost" (click)="auth.logout()">Déconnexion</button>
      </aside>
      <main class="content"><router-outlet /></main>
    </div>
    <ng-template #bare><router-outlet /></ng-template>
  `,
  styles: [`
    .shell { display: grid; grid-template-columns: 240px 1fr; min-height: 100vh; }
    .side { padding: 1.25rem; border-right: 1px solid var(--line); background: rgba(2,6,23,.35); }
    .brand { font-size: 1.6rem; font-weight: 800; letter-spacing: -0.03em; }
    .small { font-size: .85rem; margin: .35rem 0 1rem; }
    nav { display: grid; gap: .45rem; margin-bottom: 1.2rem; }
    nav a { padding: .55rem .7rem; border-radius: 10px; background: rgba(148,163,184,.08); }
    nav a:hover { background: rgba(20,184,166,.18); }
    .content { padding: 1.25rem 1.4rem 2rem; }
    @media (max-width: 860px) {
      .shell { grid-template-columns: 1fr; }
      .side { border-right: 0; border-bottom: 1px solid var(--line); }
    }
  `],
})
export class AppComponent {
  constructor(public auth: AuthService) {}
}
