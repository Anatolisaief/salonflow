import {
  ChangeDetectorRef,
  Component,
  inject,
  OnInit,
  signal
} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {HttpErrorResponse} from '@angular/common/http';
import {UsuarioService} from '../../services/usuario';
import {EmpleadoService} from '../../services/empleado';
import {UsuarioRequest} from '../../models/usuario-request';
import {UsuarioUpdateRequest} from '../../models/usuario-update-request';
import {UsuarioResponse} from '../../models/usuario-response';
import {Empleado} from '../../models/empleado';

type Rol='ADMIN'|'EMPLEADO';

interface UsuarioFormulario{
  username:string;
  password:string;
  rol:Rol;
  empleadoId:number|null;
}

@Component({
  selector:'app-usuarios',
  imports:[FormsModule],
  templateUrl:'./usuarios.html',
  styleUrl:'./usuarios.css'
})
export class Usuarios implements OnInit{
  private usuarioService=inject(UsuarioService);
  private empleadoService=inject(EmpleadoService);
  private changeDetector=inject(ChangeDetectorRef);

  usuarios=signal<UsuarioResponse[]>([]);
  empleados=signal<Empleado[]>([]);

  usuarioEditandoId=signal<number|null>(null);
  usuarioEliminarId=signal<number|null>(null);

  paginaActual=signal(1);
  readonly elementosPorPagina=10;

  mensaje=signal<string|null>(null);
  tipoAlerta=signal<'success'|'danger'|'warning'>('success');

  nuevoUsuario:UsuarioFormulario=this.crearUsuarioVacio();

  ngOnInit():void{
    this.cargarUsuarios();
    this.cargarEmpleados();
  }

  cargarUsuarios():void{
    this.usuarioService.getUsuarios().subscribe({
      next:usuarios=>{
        const usuariosOrdenados=[...usuarios]
          .sort((a,b)=>a.id-b.id);

        this.usuarios.set(usuariosOrdenados);
        this.paginaActual.set(1);
      },
      error:error=>{
        console.error('Error al cargar usuarios:',error);

        this.mostrarAlerta(
          'Ha ocurrido un error al cargar los usuarios.',
          'danger'
        );
      }
    });
  }

  cargarEmpleados():void{
    this.empleadoService.getEmpleados().subscribe({
      next:empleados=>{
        this.empleados.set(
          [...empleados].sort(
            (a,b)=>a.nombre.localeCompare(b.nombre)
          )
        );
      },
      error:error=>{
        console.error('Error al cargar empleados:',error);

        this.mostrarAlerta(
          'Ha ocurrido un error al cargar los empleados.',
          'danger'
        );
      }
    });
  }

  guardarUsuario():void{
    if(!this.validarUsuario()){
      return;
    }

    const id=this.usuarioEditandoId();

    if(id===null){
      this.crearUsuario();
    }else{
      this.actualizarUsuario(id);
    }
  }

  private crearUsuario():void{
    const usuario:UsuarioRequest={
      username:this.nuevoUsuario.username.trim(),
      password:this.nuevoUsuario.password.trim(),
      rol:this.nuevoUsuario.rol,
      empleadoId:this.nuevoUsuario.empleadoId
    };

    this.usuarioService.crearUsuario(usuario).subscribe({
      next:()=>{
        this.limpiarFormulario();
        this.cargarUsuarios();

        this.mostrarAlerta(
          'Usuario creado correctamente.',
          'success'
        );
      },
      error:error=>{
        console.error('Error al crear usuario:',error);

        this.mostrarAlerta(
          this.obtenerMensajeError(
            error,
            'No se ha podido crear el usuario.'
          ),
          'danger'
        );
      }
    });
  }

  editarUsuario(usuario:UsuarioResponse):void{
    this.usuarioEditandoId.set(usuario.id);

    this.nuevoUsuario={
      username:usuario.username,
      password:'',
      rol:usuario.rol,
      empleadoId:usuario.empleadoId
    };

    this.changeDetector.markForCheck();

    window.scrollTo({
      top:0,
      behavior:'smooth'
    });
  }

  private actualizarUsuario(id:number):void{
    const usuario:UsuarioUpdateRequest={
      username:this.nuevoUsuario.username.trim(),
      password:this.nuevoUsuario.password.trim(),
      rol:this.nuevoUsuario.rol,
      empleadoId:this.nuevoUsuario.empleadoId
    };

    this.usuarioService.actualizarUsuario(id,usuario).subscribe({
      next:()=>{
        this.cancelarEdicion();
        this.cargarUsuarios();

        this.mostrarAlerta(
          'Usuario actualizado correctamente.',
          'success'
        );
      },
      error:error=>{
        console.error('Error al actualizar usuario:',error);

        this.mostrarAlerta(
          this.obtenerMensajeError(
            error,
            'No se ha podido actualizar el usuario.'
          ),
          'danger'
        );
      }
    });
  }

  abrirModalEliminar(id:number):void{
    this.usuarioEliminarId.set(id);
  }

  cerrarModalEliminar():void{
    this.usuarioEliminarId.set(null);
  }

  confirmarEliminar():void{
    const id=this.usuarioEliminarId();

    if(id===null){
      return;
    }

    this.usuarioService.eliminarUsuario(id).subscribe({
      next:()=>{
        this.cerrarModalEliminar();
        this.cargarUsuarios();

        this.mostrarAlerta(
          'Usuario eliminado correctamente.',
          'success'
        );
      },
      error:error=>{
        console.error('Error al eliminar usuario:',error);
        this.cerrarModalEliminar();

        this.mostrarAlerta(
          this.obtenerMensajeError(
            error,
            'No se ha podido eliminar el usuario.'
          ),
          'danger'
        );
      }
    });
  }

  cancelarEdicion():void{
    this.usuarioEditandoId.set(null);
    this.limpiarFormulario();
  }

  limpiarFormulario():void{
    this.nuevoUsuario=this.crearUsuarioVacio();
    this.changeDetector.markForCheck();
  }

  private crearUsuarioVacio():UsuarioFormulario{
    return{
      username:'',
      password:'',
      rol:'EMPLEADO',
      empleadoId:null
    };
  }

  private validarUsuario():boolean{
    const username=this.nuevoUsuario.username.trim();
    const password=this.nuevoUsuario.password.trim();

    if(username.length<3){
      this.mostrarAlerta(
        'El usuario debe tener al menos 3 caracteres.',
        'danger'
      );
      return false;
    }

    if(username.length>50){
      this.mostrarAlerta(
        'El usuario no puede superar los 50 caracteres.',
        'danger'
      );
      return false;
    }

    if(
      this.usuarioEditandoId()===null
      &&password.length<6
    ){
      this.mostrarAlerta(
        'La contraseña debe tener al menos 6 caracteres.',
        'danger'
      );
      return false;
    }

    if(
      this.usuarioEditandoId()!==null
      &&password!==''
      &&password.length<6
    ){
      this.mostrarAlerta(
        'La nueva contraseña debe tener al menos 6 caracteres.',
        'danger'
      );
      return false;
    }

    if(password.length>100){
      this.mostrarAlerta(
        'La contraseña no puede superar los 100 caracteres.',
        'danger'
      );
      return false;
    }

    return true;
  }

  empleadoDisponible(empleado:Empleado):boolean{
    const usuarioEditando=this.usuarioEditandoId();

    return !this.usuarios().some(usuario=>
      usuario.empleadoId===empleado.id
      &&usuario.id!==usuarioEditando
    );
  }

  private obtenerMensajeError(
    error:HttpErrorResponse,
    mensajePredeterminado:string
  ):string{
    const mensajeBackend=
      error.error?.message
      ||error.error?.detail
      ||error.error?.error;

    return typeof mensajeBackend==='string'
      ? mensajeBackend
      : mensajePredeterminado;
  }

  mostrarAlerta(
    mensaje:string,
    tipo:'success'|'danger'|'warning'
  ):void{
    this.mensaje.set(mensaje);
    this.tipoAlerta.set(tipo);

    window.scrollTo({
      top:0,
      behavior:'smooth'
    });

    setTimeout(()=>{
      this.mensaje.set(null);
    },5000);
  }

  usuariosPagina():UsuarioResponse[]{
    const inicio=
      (this.paginaActual()-1)*this.elementosPorPagina;

    return this.usuarios().slice(
      inicio,
      inicio+this.elementosPorPagina
    );
  }

  totalPaginas():number{
    return Math.ceil(
      this.usuarios().length/this.elementosPorPagina
    );
  }

  paginas():number[]{
    return Array.from(
      {length:this.totalPaginas()},
      (_,indice)=>indice+1
    );
  }

  cambiarPagina(pagina:number):void{
    if(pagina>=1&&pagina<=this.totalPaginas()){
      this.paginaActual.set(pagina);
    }
  }
}