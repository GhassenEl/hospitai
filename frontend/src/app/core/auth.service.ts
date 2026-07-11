import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';

export type AuthUser = { id: string; email: string; name: string; role: string };

@Injectable({ providedIn: 'root' })
export class AuthService {
  user = signal<AuthUser | null>(this.readUser());

  constructor(private http: HttpClient, private router: Router) {}

  get token(): string | null {
    return localStorage.getItem('hospitai_token');
  }

  login(email: string, password: string) {
    return this.http
      .post<{ token: string; user: AuthUser }>('/api/v1/auth/login', { email, password })
      .pipe(
        tap((res) => {
          localStorage.setItem('hospitai_token', res.token);
          localStorage.setItem('hospitai_user', JSON.stringify(res.user));
          this.user.set(res.user);
        })
      );
  }

  logout() {
    localStorage.removeItem('hospitai_token');
    localStorage.removeItem('hospitai_user');
    this.user.set(null);
    this.router.navigateByUrl('/login');
  }

  private readUser(): AuthUser | null {
    try {
      const raw = localStorage.getItem('hospitai_user');
      return raw ? (JSON.parse(raw) as AuthUser) : null;
    } catch {
      return null;
    }
  }
}
