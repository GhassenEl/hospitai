import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { NgIf } from '@angular/common';
import { AuthService } from '../core/auth.service';

@Component({
  standalone: true,
  imports: [FormsModule, NgIf],
  template: `
    <div class="wrap">
      <div class="card login">
        <h1>HospitAI</h1>
        <p class="muted">Gestion hospitalière intelligente — JWT</p>
        <label>Email</label>
        <input [(ngModel)]="email" placeholder="admin&#64;hospitai.tn" />
        <label>Mot de passe</label>
        <input type="password" [(ngModel)]="password" />
        <p class="err" *ngIf="error">{{ error }}</p>
        <button class="btn" (click)="submit()" [disabled]="loading">Connexion</button>
        <p class="muted tip">admin&#64;hospitai.tn · doctor&#64;hospitai.tn · nurse&#64;hospitai.tn<br/>Mot de passe: HospitAI2026!</p>
      </div>
    </div>
  `,
  styles: [`
    .wrap { min-height: 100vh; display: grid; place-items: center; padding: 1rem; }
    .login { width: min(420px, 100%); display: grid; gap: .55rem; }
    h1 { margin: 0; font-size: 2rem; letter-spacing: -0.03em; }
    .err { color: #fca5a5; margin: 0; }
    .tip { font-size: .82rem; line-height: 1.45; }
  `],
})
export class LoginPage {
  email = 'admin@hospitai.tn';
  password = 'HospitAI2026!';
  error = '';
  loading = false;

  constructor(private auth: AuthService, private router: Router) {}

  submit() {
    this.loading = true;
    this.error = '';
    this.auth.login(this.email, this.password).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigateByUrl('/');
      },
      error: (e) => {
        this.loading = false;
        this.error = e?.error?.error || 'Connexion impossible';
      },
    });
  }
}
