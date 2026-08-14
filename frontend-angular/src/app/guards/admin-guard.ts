import {inject} from '@angular/core';
import {CanActivateFn,Router} from '@angular/router';
import {AuthService} from '../services/auth';
import {catchError,map,of} from 'rxjs';

// impide que un empleado entre en páginas reservadas al administrador

export const adminGuard:CanActivateFn=()=>{
  const authService=inject(AuthService);
  const router=inject(Router);

  return authService.obtenerUsuarioActual().pipe(
    map(usuario=>{
      if(usuario.rol==='ADMIN'){
        return true;
      }

      return router.createUrlTree(['/acceso-denegado']);
    }),
    catchError(()=>{
      return of(
        router.createUrlTree(['/login'])
      );
    })
  );
};