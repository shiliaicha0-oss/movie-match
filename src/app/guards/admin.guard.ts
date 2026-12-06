import { inject } from '@angular/core';
import { Router } from '@angular/router';
import type { CanActivateFn } from '@angular/router';

import { AdminService } from '../services/admin.service';

export const adminGuard: CanActivateFn = async () => {
  const admin = inject(AdminService);
  const router = inject(Router);
  if (await admin.isAdmin()) {
    return true;
  }
  return router.createUrlTree(['/home']);
};