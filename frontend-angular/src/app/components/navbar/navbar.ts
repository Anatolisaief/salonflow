import {Component,inject,OnInit,signal} from '@angular/core';
import {RouterLink,RouterLinkActive} from '@angular/router';
import {HttpClient} from '@angular/common/http';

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
  private http=inject(HttpClient);

  usuario=signal<UsuarioActual|null>(null);
  menuUsuarioAbierto=signal(false);

  ngOnInit():void{
    this.cargarUsuario();
  }

  cargarUsuario():void{
    this.http.get<UsuarioActual>(
      'http://localhost:8080/auth/me',
      {withCredentials:true}
    ).subscribe({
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
    this.http.post(
      'http://localhost:8080/logout',
      {},
      {withCredentials:true,responseType:'text'}
    ).subscribe({
      next:()=>{
        window.location.href='http://localhost:8080/login.html';
      },
      error:error=>{
        console.error('Error al cerrar sesión:',error);
      }
    });
  }
}