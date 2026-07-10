import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

const TOKEN_KEY = 'ttf_access_token';
const USER_KEY = 'ttf_user';

@Injectable({ providedIn: 'root' })
export class TokenStorageService {
  // Cache em memória para leitura síncrona (ex.: dentro do interceptor)
  private cachedToken: string | null = null;

  async setSession(accessToken: string, user: { login: string; nome: string }): Promise<void> {
    this.cachedToken = accessToken;
    await Preferences.set({ key: TOKEN_KEY, value: accessToken });
    await Preferences.set({ key: USER_KEY, value: JSON.stringify(user) });
  }

  async loadToken(): Promise<string | null> {
    if (this.cachedToken) {
      return this.cachedToken;
    }
    const { value } = await Preferences.get({ key: TOKEN_KEY });
    this.cachedToken = value;
    return value;
  }

  getTokenSync(): string | null {
    return this.cachedToken;
  }

  async getUser(): Promise<{ login: string; nome: string } | null> {
    const { value } = await Preferences.get({ key: USER_KEY });
    return value ? JSON.parse(value) : null;
  }

  async clear(): Promise<void> {
    this.cachedToken = null;
    await Preferences.remove({ key: TOKEN_KEY });
    await Preferences.remove({ key: USER_KEY });
  }
}
