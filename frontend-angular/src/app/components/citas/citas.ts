import {
  ChangeDetectorRef,
  Component,
  inject,
  OnInit,
  signal
} from '@angular/core';

import {FormsModule} from '@angular/forms';
import {NgClass} from '@angular/common';
import {CitaService} from '../../services/cita';
import {ClienteService} from '../../services/cliente';
import {EmpleadoService} from '../../services/empleado';
import {ServicioService} from '../../services/servicio';
import {
  Cita,
  CitaFormulario,
  EstadoCita
} from '../../models/cita';
import {Cliente} from '../../models/cliente';
import {Empleado} from '../../models/empleado';
import {Servicio} from '../../models/servicio';

@Component({
  selector:'app-citas',
  imports:[FormsModule, NgClass],
  templateUrl:'./citas.html',
  styleUrl:'./citas.css'
})
export class Citas implements OnInit{
  private citaService=inject(CitaService);
  private clienteService=inject(ClienteService);
  private empleadoService=inject(EmpleadoService);
  private servicioService=inject(ServicioService);
  private changeDetector=inject(ChangeDetectorRef);

  citas=signal<Cita[]>([]);
  citasFiltradas=signal<Cita[]>([]);
  clientes=signal<Cliente[]>([]);
  empleados=signal<Empleado[]>([]);
  servicios=signal<Servicio[]>([]);

  citaEditandoId=signal<number|null>(null);
  citaEliminarId=signal<number|null>(null);

  paginaActual=signal(1);
  readonly elementosPorPagina=10;

  tipoBusqueda='estado';
  textoBusqueda='';

  mensaje=signal<string|null>(null);
  tipoAlerta=signal<'success'|'danger'|'warning'>('success');

  nuevaCita:CitaFormulario=this.crearCitaVacia();

  ngOnInit():void{
    this.cargarClientes();
    this.cargarEmpleados();
    this.cargarServicios();
    this.cargarCitas();
  }

  cargarCitas():void{
    this.citaService.getCitas().subscribe({
      next:citas=>{//mostrar las citas más recientes primero
        const citasOrdenadas=[...citas].sort(
  (a,b)=>new Date(b.fechaHora).getTime()-new Date(a.fechaHora).getTime()
);

        this.citas.set(citasOrdenadas);
        this.citasFiltradas.set(citasOrdenadas);
        this.paginaActual.set(1);
      },
      error:error=>{
        console.error('Error al cargar citas:',error);
        this.mostrarAlerta(
          'Ha ocurrido un error al cargar las citas.',
          'danger'
        );
      }
    });
  }

  cargarClientes():void{
    this.clienteService.getClientes().subscribe({
      next:clientes=>{
        this.clientes.set(
          [...clientes].sort((a,b)=>a.nombre.localeCompare(b.nombre))
        );
      },
      error:error=>{
        console.error('Error al cargar clientes:',error);
      }
    });
  }

  cargarEmpleados():void{
    this.empleadoService.getEmpleados().subscribe({
      next:empleados=>{
        this.empleados.set(
          [...empleados].sort((a,b)=>a.nombre.localeCompare(b.nombre))
        );
      },
      error:error=>{
        console.error('Error al cargar empleados:',error);
      }
    });
  }

  cargarServicios():void{
    this.servicioService.getServicios().subscribe({
      next:servicios=>{
        this.servicios.set(
          [...servicios].sort((a,b)=>a.nombre.localeCompare(b.nombre))
        );
      },
      error:error=>{
        console.error('Error al cargar servicios:',error);
      }
    });
  }

  guardarCita():void{
    if(!this.validarCita()){
      return;
    }

    const id=this.citaEditandoId();

    if(id===null){
      this.crearCita();
    }else{
      this.actualizarCita(id);
    }
  }

  private crearCita():void{
    this.citaService.crearCita(this.nuevaCita).subscribe({
      next:()=>{
        this.limpiarFormulario();
        this.cargarCitas();
        this.mostrarAlerta(
          'Cita creada correctamente.',
          'success'
        );
      },
      error:error=>{
        console.error('Error al crear cita:',error);
        this.mostrarAlerta(
          'No se pudo crear la cita. El empleado puede tener otra cita en esa fecha y hora.',
          'danger'
        );
      }
    });
  }

  editarCita(cita:Cita):void{
    this.citaEditandoId.set(cita.id);

    this.nuevaCita={
      fechaHora:this.formatearFechaFormulario(cita.fechaHora),
      estado:cita.estado,
      clienteId:cita.cliente.id,
      empleadoId:cita.empleado.id,
      servicioId:cita.servicio.id
    };

    this.changeDetector.markForCheck();

    window.scrollTo({
      top:0,
      behavior:'smooth'
    });
  }

  private actualizarCita(id:number):void{
    this.citaService.actualizarCita(id,this.nuevaCita).subscribe({
      next:()=>{
        this.cancelarEdicion();
        this.cargarCitas();
        this.mostrarAlerta(
          'Cita actualizada correctamente.',
          'success'
        );
      },
      error:error=>{
        console.error('Error al actualizar cita:',error);
        this.mostrarAlerta(
          'No se pudo actualizar la cita. El empleado puede tener otra cita en esa fecha y hora.',
          'danger'
        );
      }
    });
  }

  abrirModalEliminar(id:number):void{
    this.citaEliminarId.set(id);
  }

  cerrarModalEliminar():void{
    this.citaEliminarId.set(null);
  }

  confirmarEliminar():void{
    const id=this.citaEliminarId();

    if(id===null){
      return;
    }

    this.citaService.eliminarCita(id).subscribe({
      next:()=>{
        this.cerrarModalEliminar();
        this.cargarCitas();
        this.mostrarAlerta(
          'Cita eliminada correctamente.',
          'success'
        );
      },
      error:error=>{
        console.error('Error al eliminar cita:',error);
        this.cerrarModalEliminar();
        this.mostrarAlerta(
          'No se ha podido eliminar la cita.',
          'danger'
        );
      }
    });
  }

  cancelarEdicion():void{
    this.citaEditandoId.set(null);
    this.limpiarFormulario();
  }

  limpiarFormulario():void{
    this.nuevaCita=this.crearCitaVacia();
    this.changeDetector.markForCheck();
  }

  private crearCitaVacia():CitaFormulario{
    return{
      fechaHora:'',
      estado:'PENDIENTE',
      clienteId:0,
      empleadoId:0,
      servicioId:0
    };
  }

  buscarCitas():void{
    const valor=this.textoBusqueda.trim().toLowerCase();

    if(valor===''){
      this.mostrarTodas();
      return;
    }

    const resultado=this.citas().filter(cita=>{
      switch(this.tipoBusqueda){
        case'id':
          return String(cita.id)===valor;

        case'estado':
          return cita.estado.toLowerCase().includes(valor);

        case'cliente':
          return cita.cliente?.nombre
            .toLowerCase()
            .includes(valor);

        case'empleado':
          return cita.empleado?.nombre
            .toLowerCase()
            .includes(valor);

        default:
          return false;
      }
    });

    this.citasFiltradas.set(resultado);
    this.paginaActual.set(1);

    if(resultado.length===0){
      this.mostrarAlerta(
        'No se encontraron citas.',
        'warning'
      );
    }
  }

  mostrarTodas():void{
    this.textoBusqueda='';
    this.citasFiltradas.set(this.citas());
    this.paginaActual.set(1);
  }

  private validarCita():boolean{
    if(!this.nuevaCita.fechaHora){
      this.mostrarAlerta(
        'Selecciona la fecha y hora de la cita.',
        'danger'
      );
      return false;
    }

    const fechaSeleccionada=new Date(this.nuevaCita.fechaHora);
    const fechaActual=new Date();

    if(
      this.citaEditandoId()===null
      && fechaSeleccionada<fechaActual
    ){
      this.mostrarAlerta(
        'La cita no puede tener una fecha pasada.',
        'danger'
      );
      return false;
    }

    if(this.nuevaCita.clienteId===0){
      this.mostrarAlerta(
        'Selecciona un cliente.',
        'danger'
      );
      return false;
    }

    if(this.nuevaCita.empleadoId===0){
      this.mostrarAlerta(
        'Selecciona un empleado.',
        'danger'
      );
      return false;
    }

    if(this.nuevaCita.servicioId===0){
      this.mostrarAlerta(
        'Selecciona un servicio.',
        'danger'
      );
      return false;
    }

    return true;
  }

  formatearFecha(fechaHora:string):string{
    if(!fechaHora){
      return '';
    }

    return new Date(fechaHora).toLocaleString('es-ES',{
      dateStyle:'short',
      timeStyle:'short'
    });
  }

  private formatearFechaFormulario(fechaHora:string):string{
    return fechaHora ? fechaHora.slice(0,16) : '';
  }

  claseEstado(estado:EstadoCita):string{
    switch(estado){
      case'CONFIRMADA':
        return 'badge-confirmada';
      case'CANCELADA':
        return 'badge-cancelada';
      case'REALIZADA':
        return 'badge-realizada';
      default:
        return 'badge-pendiente';
    }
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

  citasPagina():Cita[]{
    const inicio=
      (this.paginaActual()-1)*this.elementosPorPagina;

    return this.citasFiltradas().slice(
      inicio,
      inicio+this.elementosPorPagina
    );
  }

  totalPaginas():number{
    return Math.ceil(
      this.citasFiltradas().length/this.elementosPorPagina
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