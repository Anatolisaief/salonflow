import {Component,inject,signal} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {Router} from '@angular/router';
import {AuthService} from '../../services/auth';

@Component({
  selector:'app-login',
  imports:[FormsModule],
  templateUrl:'./login.html',
  styleUrl:'./login.css'
})
export class LoginComponent{
  private authService=inject(AuthService);
  private router=inject(Router);

  username='';
  password='';

  error=signal<string|null>(null);
  cargando=signal(false);

  iniciarSesion():void{
    this.error.set(null);

    if(!this.username.trim()||!this.password){
      this.error.set('Introduce usuario y contraseña.');
      return;
    }

    this.cargando.set(true);

    this.authService
      .login(this.username.trim(),this.password)
      .subscribe({
        next:()=>{
          this.cargando.set(false);
          this.router.navigate(['/inicio']);
        },
        error:error=>{
          console.error('Error al iniciar sesión:',error);

          this.cargando.set(false);
          this.error.set('Usuario o contraseña incorrectos.');
        }
      });
  }
}