import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '@src/app/features/users/services/auth.service';
import { NotificationsService } from '../services/notifications.service';

export const authGuard: CanActivateFn = (route, state) => {

  const authService = inject(AuthService);
  const router = inject(Router);
  const notificationService = inject(NotificationsService);

  if (authService.isAuthenticated()) {

    return true;
  }
  notificationService.error('Please log in to access this page.');
  return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });

};
