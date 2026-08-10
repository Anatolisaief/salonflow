import {Routes} from '@angular/router';

import {Inicio} from './components/inicio/inicio';
import {Clientes} from './components/clientes/clientes';
import {ClienteDetalle} from './components/cliente-detalle/cliente-detalle';
import {Citas} from './components/citas/citas';
import {Empleados} from './components/empleados/empleados';
import {Servicios} from './components/servicios/servicios';
import {Productos} from './components/productos/productos';
import {Promociones} from './components/promociones/promociones';
import {Usuarios} from './components/usuarios/usuarios';
import {AccesoDenegado} from './components/acceso-denegado/acceso-denegado';
import {PerfilComponent} from './components/perfil/perfil';
import {LoginComponent} from './components/login/login';

import {authGuard} from './guards/auth-guard';
import {adminGuard} from './guards/admin-guard';

export const routes:Routes=[
  {
    path:'',
    redirectTo:'login',
    pathMatch:'full'
  },
  {
    path:'login',
    component:LoginComponent
  },
  {
    path:'inicio',
    component:Inicio,
    canActivate:[authGuard]
  },
  {
    path:'clientes',
    component:Clientes,
    canActivate:[authGuard]
  },
  {
    path:'clientes/:id',
    component:ClienteDetalle,
    canActivate:[authGuard]
  },
  {
    path:'citas',
    component:Citas,
    canActivate:[authGuard]
  },
  {
    path:'empleados',
    component:Empleados,
    canActivate:[authGuard,adminGuard]
  },
  {
    path:'servicios',
    component:Servicios,
    canActivate:[authGuard]
  },
  {
    path:'productos',
    component:Productos,
    canActivate:[authGuard,adminGuard]
  },
  {
    path:'promociones',
    component:Promociones,
    canActivate:[authGuard,adminGuard]
  },
  {
    path:'usuarios',
    component:Usuarios,
    canActivate:[authGuard,adminGuard]
  },
  {
    path:'perfil',
    component:PerfilComponent,
    canActivate:[authGuard]
  },
  {
    path:'acceso-denegado',
    component:AccesoDenegado,
    canActivate:[authGuard]
  },
  {
    path:'**',
    redirectTo:'login'
  }
];