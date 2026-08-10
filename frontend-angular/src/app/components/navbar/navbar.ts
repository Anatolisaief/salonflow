import {Component,inject,OnInit,signal} from '@angular/core';
import {Router,RouterLink,RouterLinkActive} from '@angular/router';
import {AuthService} from '../../services/auth';

interface UsuarioActual{
  nombreMostrado:string;
  rol:string;
}

@Component({
  selector:'app-navbar',
  imports:[RouterLink,RouterLinkActive],
  templateUrl:'./navbar.html',
  styleUrl:'./navbar.css'
})
export class Navbar implements OnInit{
  private authService=inject(AuthService);
  private router=inject(Router);

  usuario=signal<UsuarioActual|null>(null);
  menuUsuarioAbierto=signal(false);

  ngOnInit():void{
    this.cargarUsuario();
  }

  cargarUsuario():void{
    this.authService.obtenerUsuarioActual().subscribe({
      next:usuario=>this.usuario.set(usuario),
      error:error=>console.error('Error al cargar usuario:',error)
    });
  }

  alternarMenuUsuario():void{
    this.menuUsuarioAbierto.update(abierto=>!abierto);
  }

  cerrarMenuUsuario():void{
    this.menuUsuarioAbierto.set(false);
  }

  cerrarSesion():void{
    this.authService.logout().subscribe({
      next:()=>{
        this.usuario.set(null);
        this.cerrarMenuUsuario();
        this.router.navigate(['/login']);
      },
      error:error=>{
        console.error('Error al cerrar sesión:',error);
        this.router.navigate(['/login']);
      }
    });
  }
}