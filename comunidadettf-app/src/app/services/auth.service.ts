import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

import { environment } from '../../environments/environment';
import { AuthResponse, LoginRequest, RegisterRequest } from '../models/auth.model';
import { TokenStorageService } from './token-storage.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  // Signal simples para a UI reagir a login/logout sem precisar de NgRx/Store.
  readonly currentUser = signal<{ login: string; nome: string } | null>(null);
private readonly baseUrl = `https://ttf-api.onrender.com/auth`;
  constructor(
    private http: HttpClient,
    private tokenStorage: TokenStorageService,
  ) {}

  register(request: RegisterRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.baseUrl}/register`, request)
      .pipe(tap((res) => this.persistSession(res)));
  }

  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.baseUrl}/login`, request)
      .pipe(tap((res) => this.persistSession(res)));
  }

  async logout(): Promise<void> {
    await this.tokenStorage.clear();
    this.currentUser.set(null);
  }

  /** Chamado na inicialização do app para restaurar a sessão salva. */
  async restoreSession(): Promise<boolean> {
    const token = await this.tokenStorage.loadToken();
    if (!token) {
      return false;
    }
    const user = await this.tokenStorage.getUser();
    this.currentUser.set(user);
    return true;
  }

  async isAuthenticated(): Promise<boolean> {
    const token = await this.tokenStorage.loadToken();
    return !!token;
  }

  private persistSession(res: AuthResponse): void {
    this.tokenStorage.setSession(res.accessToken, { login: res.login, nome: res.nome });
    this.currentUser.set({ login: res.login, nome: res.nome });
  }
}
