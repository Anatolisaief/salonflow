import {inject} from '@angular/core';
import {CanActivateFn, Router} from '@angular/router';
import {AuthService} from '../services/auth';
import {catchError, map, of} from 'rxjs';

// comprueba que el usuario esté autenticado

export const authGuard:CanActivateFn=()=>{
  const authService=inject(AuthService);
  const router=inject(Router);

  return authService.obtenerUsuarioActual().pipe(
    map(()=>{
      return true;
    }),
    catchError(()=>{
      return of(
        router.createUrlTree(['/login'])
      );
    })
  );
};