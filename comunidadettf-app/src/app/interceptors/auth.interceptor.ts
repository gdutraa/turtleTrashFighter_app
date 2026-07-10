import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, from, switchMap, throwError } from 'rxjs';

import { TokenStorageService } from '../services/token-storage.service';

/**
 * Anexa o header "Authorization: Bearer <token>" em toda requisição
 * (exceto /auth/**, que não exige autenticação) e trata 401 fazendo logout
 * automático + redirecionamento para a tela de login.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const tokenStorage = inject(TokenStorageService);
  const router = inject(Router);

  const isAuthRoute = req.url.includes('/auth/');

  return from(isAuthRoute ? Promise.resolve<string | null>(null) : tokenStorage.loadToken()).pipe(
    switchMap((token) => {
      const authReq = token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

      return next(authReq).pipe(
        catchError((error: HttpErrorResponse) => {
          if (error.status === 401 && !isAuthRoute) {
            tokenStorage.clear().then(() => router.navigateByUrl('/login', { replaceUrl: true }));
          }
          return throwError(() => error);
        }),
      );
    }),
  );
};
