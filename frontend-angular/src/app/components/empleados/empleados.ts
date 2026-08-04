import {
  ChangeDetectorRef,
  Component,
  inject,
  OnInit,
  signal
} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {EmpleadoService} from '../../services/empleado';
import {
  Empleado,
  EmpleadoFormulario
} from '../../models/empleado';

@Component({
  selector:'app-empleados',
  imports:[FormsModule],
  templateUrl:'./empleados.html',
  styleUrl:'./empleados.css'
})
export class Empleados implements OnInit{
  private empleadoService=inject(EmpleadoService);
  private changeDetector=inject(ChangeDetectorRef);

  empleados=signal<Empleado[]>([]);
  empleadoEditandoId=signal<number|null>(null);
  empleadoEliminarId=signal<number|null>(null);

  paginaActual=signal(1);
  readonly elementosPorPagina=10;

  mensaje=signal<string|null>(null);
  tipoAlerta=signal<'success'|'danger'|'warning'>('success');

  nuevoEmpleado:EmpleadoFormulario=this.crearEmpleadoVacio();

  ngOnInit():void{
    this.cargarEmpleados();
  }

  cargarEmpleados():void{
    this.empleadoService.getEmpleados().subscribe({
      next:empleados=>{
        const empleadosOrdenados=[...empleados]
          .sort((a,b)=>a.id-b.id);

        this.empleados.set(empleadosOrdenados);
        this.paginaActual.set(1);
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

  guardarEmpleado():void{
    if(!this.validarEmpleado()){
      return;
    }

    const id=this.empleadoEditandoId();

    if(id===null){
      this.crearEmpleado();
    }else{
      this.actualizarEmpleado(id);
    }
  }

  private crearEmpleado():void{
    this.empleadoService.crearEmpleado(this.nuevoEmpleado).subscribe({
      next:()=>{
        this.limpiarFormulario();
        this.cargarEmpleados();
        this.mostrarAlerta(
          'Empleado creado correctamente.',
          'success'
        );
      },
      error:error=>{
        console.error('Error al crear empleado:',error);
        this.mostrarAlerta(
          'No se ha podido crear el empleado.',
          'danger'
        );
      }
    });
  }

  editarEmpleado(empleado:Empleado):void{
    this.empleadoEditandoId.set(empleado.id);

    this.nuevoEmpleado={
      nombre:empleado.nombre,
      cargo:empleado.cargo,
      horaInicio:this.formatearHora(empleado.horaInicio),
      horaFin:this.formatearHora(empleado.horaFin)
    };

    this.changeDetector.markForCheck();

    window.scrollTo({
      top:0,
      behavior:'smooth'
    });
  }

  private actualizarEmpleado(id:number):void{
    this.empleadoService
      .actualizarEmpleado(id,this.nuevoEmpleado)
      .subscribe({
        next:()=>{
          this.cancelarEdicion();
          this.cargarEmpleados();
          this.mostrarAlerta(
            'Empleado actualizado correctamente.',
            'success'
          );
        },
        error:error=>{
          console.error('Error al actualizar empleado:',error);
          this.mostrarAlerta(
            'No se ha podido actualizar el empleado.',
            'danger'
          );
        }
      });
  }

  abrirModalEliminar(id:number):void{
    this.empleadoEliminarId.set(id);
  }

  cerrarModalEliminar():void{
    this.empleadoEliminarId.set(null);
  }

  confirmarEliminar():void{
    const id=this.empleadoEliminarId();

    if(id===null){
      return;
    }

    this.empleadoService.eliminarEmpleado(id).subscribe({
      next:()=>{
        this.cerrarModalEliminar();
        this.cargarEmpleados();
        this.mostrarAlerta(
          'Empleado eliminado correctamente.',
          'success'
        );
      },
      error:error=>{
        console.error('Error al eliminar empleado:',error);
        this.cerrarModalEliminar();
        this.mostrarAlerta(
          'No se puede eliminar este empleado porque tiene datos relacionados.',
          'danger'
        );
      }
    });
  }

  cancelarEdicion():void{
    this.empleadoEditandoId.set(null);
    this.limpiarFormulario();
  }

  limpiarFormulario():void{
    this.nuevoEmpleado=this.crearEmpleadoVacio();
    this.changeDetector.markForCheck();
  }

  private crearEmpleadoVacio():EmpleadoFormulario{
    return{
      nombre:'',
      cargo:'',
      horaInicio:'',
      horaFin:''
    };
  }

  private validarEmpleado():boolean{
    const nombre=this.nuevoEmpleado.nombre.trim();
    const cargo=this.nuevoEmpleado.cargo.trim();
    const horaInicio=this.nuevoEmpleado.horaInicio;
    const horaFin=this.nuevoEmpleado.horaFin;

    if(nombre.length<2||nombre.length>50){
      this.mostrarAlerta(
        'El nombre debe tener entre 2 y 50 caracteres.',
        'danger'
      );
      return false;
    }

    if(!/^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s'-]+$/.test(nombre)){
      this.mostrarAlerta(
        'El nombre solo puede contener letras, espacios, guiones y apóstrofes.',
        'danger'
      );
      return false;
    }

    if(cargo.length<2||cargo.length>50){
      this.mostrarAlerta(
        'El cargo debe tener entre 2 y 50 caracteres.',
        'danger'
      );
      return false;
    }

    if(!/^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s]+$/.test(cargo)){
      this.mostrarAlerta(
        'El cargo solo puede contener letras y espacios.',
        'danger'
      );
      return false;
    }

    if(!horaInicio||!horaFin){
      this.mostrarAlerta(
        'Debes seleccionar la hora de inicio y la hora de fin.',
        'danger'
      );
      return false;
    }

    if(horaInicio>=horaFin){
      this.mostrarAlerta(
        'La hora de inicio debe ser anterior a la hora de fin.',
        'danger'
      );
      return false;
    }

    return true;
  }

  formatearHora(hora:string):string{
    return hora ? hora.slice(0,5) : '';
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

  empleadosPagina():Empleado[]{
    const inicio=
      (this.paginaActual()-1)*this.elementosPorPagina;

    return this.empleados().slice(
      inicio,
      inicio+this.elementosPorPagina
    );
  }

  totalPaginas():number{
    return Math.ceil(
      this.empleados().length/this.elementosPorPagina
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