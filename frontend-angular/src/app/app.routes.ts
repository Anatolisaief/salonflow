import {Routes} from '@angular/router';
import {Clientes} from './components/clientes/clientes';
import {ClienteDetalle} from './components/cliente-detalle/cliente-detalle';
import {Citas} from './components/citas/citas';
import {Empleados} from './components/empleados/empleados';
import {Servicios} from './components/servicios/servicios';
import {Productos} from './components/productos/productos';
import {Promociones} from './components/promociones/promociones';
import {Usuarios} from './components/usuarios/usuarios';
import {PerfilComponent} from './components/perfil/perfil';

export const routes:Routes=[
  {
    path:'',
    redirectTo:'clientes',
    pathMatch:'full'
  },
  {
    path:'clientes',
    component:Clientes
  },
  {
    path:'clientes/:id',
    component:ClienteDetalle
  },
  {
    path:'citas',
    component:Citas
  },
  {
    path:'empleados',
    component:Empleados
  },
  {
    path:'servicios',
    component:Servicios
  },
  {
    path:'productos',
    component:Productos
  },
  {
    path:'promociones',
    component:Promociones
  },
  {
    path:'usuarios',
    component:Usuarios
  },
  {
  path:'perfil',
  component:PerfilComponent
},
  {
    path:'**',
    redirectTo:'clientes'
  }
];