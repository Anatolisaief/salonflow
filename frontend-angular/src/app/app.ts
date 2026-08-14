// Componente raíz de la aplicación. Carga la estructura principal,
// la navegación entre rutas y la barra de navegación.

import {Component,inject} from '@angular/core';
import {Router,RouterOutlet} from '@angular/router';
import {Navbar} from './components/navbar/navbar';

@Component({
  //identifica este componente. Es el <app-root> que aparece en index.html.
  selector:'app-root',
  //elementos Angular que este componente necesita
  imports:[RouterOutlet,Navbar],
  //indica qué HTML utiliza el componente
  templateUrl:'./app.html',
  //indica su CSS
  styleUrl:'./app.css'
})
export class App{
//obtiene el Router de Angular para poder consultar/controlar la navegación
  router=inject(Router);

}