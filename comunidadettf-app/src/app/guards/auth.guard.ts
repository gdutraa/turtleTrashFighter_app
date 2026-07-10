import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = async () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const authenticated = await authService.isAuthenticated();
  if (authenticated) {
    return true;
  }

  router.navigateByUrl('/login', { replaceUrl: true });
  return false;
};

/** Impede usuários já logados de acessarem login/cadastro novamente. */
export const guestGuard: CanActivateFn = async () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const authenticated = await authService.isAuthenticated();
  if (!authenticated) {
    return true;
  }

  router.navigateByUrl('/saves', { replaceUrl: true });
  return false;
};
