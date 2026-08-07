import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { GameSaveResponse } from '../models/game-save.model';

@Injectable({ providedIn: 'root' })
export class GameSaveService {
  private readonly baseUrl = `https://ttf-api.onrender.com/saves`;

  constructor(private http: HttpClient) {}

  /** GET /saves — lista todos os slots de save do jogador autenticado. */
  getAll(): Observable<GameSaveResponse[]> {
    return this.http.get<GameSaveResponse[]>(this.baseUrl);
  }

  /** GET /saves/{slotIndex} — detalhe de um slot específico. */
  getOne(slotIndex: number): Observable<GameSaveResponse> {
    return this.http.get<GameSaveResponse>(`${this.baseUrl}/${slotIndex}`);
  }

  /** DELETE /saves/{slotIndex} — apaga um slot de save. */
  delete(slotIndex: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${slotIndex}`);
  }
}
