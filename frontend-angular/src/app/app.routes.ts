// Define las rutas de navegación de la aplicación y controla el acceso
// a determinadas páginas según la autenticación y el rol del usuario.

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

// array de objetos que representan rutas
export const routes:Routes=[
  {
    path:'', //URL de la página
    redirectTo:'login', //en vez de mostrar un componente, redirige a otra ruta.
    pathMatch:'full' //si la ruta es exactamente /, redirige a /login
  },
  {
    path:'login',
    component:LoginComponent //componente que Angular debe mostrar cuando se entra en esa URL
  },
  {
    path:'inicio',
    component:Inicio,
    canActivate:[authGuard] //guards que deben dar permiso antes de entrar.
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
    path:'**',  //** significa cualquier ruta que no exista.
    redirectTo:'login'
  }
];