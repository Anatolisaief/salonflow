import {
  ChangeDetectorRef,
  Component,
  inject,
  OnInit,
  signal
} from '@angular/core';
import {ActivatedRoute,RouterLink} from '@angular/router';
import {FormsModule} from '@angular/forms';

import {ClienteService} from '../../services/cliente';
import {ServicioService} from '../../services/servicio';
import {HistorialClienteService} from '../../services/historial-cliente';
import {AuthService} from '../../services/auth';

import {Cliente} from '../../models/cliente';
import {Servicio} from '../../models/servicio';
import {
  HistorialCliente,
  HistorialClienteFormulario
} from '../../models/historial-cliente';

@Component({
  selector:'app-cliente-detalle',
  imports:[FormsModule,RouterLink],
  templateUrl:'./cliente-detalle.html',
  styleUrl:'./cliente-detalle.css'
})
export class ClienteDetalle implements OnInit{
  private route=inject(ActivatedRoute);
  private clienteService=inject(ClienteService);
  private servicioService=inject(ServicioService);
  private historialService=inject(HistorialClienteService);
  private authService=inject(AuthService);
  private changeDetector=inject(ChangeDetectorRef);

  clienteId=0;

  cliente=signal<Cliente|null>(null);
  servicios=signal<Servicio[]>([]);
  historial=signal<HistorialCliente[]>([]);

  historialEditandoId=signal<number|null>(null);
  historialEliminarId=signal<number|null>(null);

  esAdmin=signal(false);

  mensaje=signal<string|null>(null);
  tipoAlerta=signal<'success'|'danger'|'warning'>('success');

  error=signal(false);

  nuevoHistorial:HistorialClienteFormulario=
    this.crearHistorialVacio();

  ngOnInit():void{
    this.clienteId=Number(
      this.route.snapshot.paramMap.get('id')
    );

    if(!this.clienteId){
      this.error.set(true);
      return;
    }

    this.cargarUsuario();
    this.cargarCliente();
    this.cargarServicios();
    this.cargarHistorial();
  }

  cargarUsuario():void{
    this.authService.obtenerUsuarioActual().subscribe({
      next:usuario=>{
        this.esAdmin.set(usuario.rol==='ADMIN');
      },
      error:error=>{
        console.error('Error al cargar usuario:',error);
      }
    });
  }

  cargarCliente():void{
    this.clienteService.getCliente(this.clienteId).subscribe({
      next:cliente=>{
        this.cliente.set(cliente);
      },
      error:error=>{
        console.error('Error al cargar cliente:',error);
        this.error.set(true);
      }
    });
  }

  cargarServicios():void{
    this.servicioService.getServicios().subscribe({
      next:servicios=>{
        this.servicios.set(
          [...servicios].sort((a,b)=>a.id-b.id)
        );
      },
      error:error=>{
        console.error('Error al cargar servicios:',error);

        this.mostrarAlerta(
          'Ha ocurrido un error al cargar los servicios.',
          'danger'
        );
      }
    });
  }

  cargarHistorial():void{
    this.historialService
      .getHistorial(this.clienteId)
      .subscribe({
        next:historial=>{
          this.historial.set(historial);
        },
        error:error=>{
          console.error('Error al cargar historial:',error);

          this.mostrarAlerta(
            'Ha ocurrido un error al cargar el historial.',
            'danger'
          );
        }
      });
  }

  guardarHistorial():void{
    if(!this.validarHistorial()){
      return;
    }

    const id=this.historialEditandoId();

    if(id===null){
      this.crearHistorial();
    }else{
      this.actualizarHistorial(id);
    }
  }

  private crearHistorial():void{
    this.historialService
      .crearHistorial(
        this.clienteId,
        this.nuevoHistorial
      )
      .subscribe({
        next:()=>{
          this.limpiarFormulario();
          this.cargarHistorial();

          this.mostrarAlerta(
            'Historial añadido correctamente.',
            'success'
          );
        },
        error:error=>{
          console.error('Error al crear historial:',error);

          this.mostrarAlerta(
            'No se ha podido añadir el historial.',
            'danger'
          );
        }
      });
  }

  editarHistorial(item:HistorialCliente):void{
    this.historialEditandoId.set(item.id);

    this.nuevoHistorial={
      fecha:item.fecha,
      servicioId:item.servicio?.id ?? null,
      tecnica:item.tecnica ?? '',
      colorAplicado:item.colorAplicado ?? '',
      productosAplicados:item.productosAplicados ?? '',
      observaciones:item.observaciones ?? '',
      fotoAntes:item.fotoAntes,
      fotoDespues:item.fotoDespues
    };

    this.changeDetector.markForCheck();

    window.scrollTo({
      top:0,
      behavior:'smooth'
    });
  }

  private actualizarHistorial(id:number):void{
    this.historialService
      .actualizarHistorial(
        this.clienteId,
        id,
        this.nuevoHistorial
      )
      .subscribe({
        next:()=>{
          this.cancelarEdicionHistorial();
          this.cargarHistorial();

          this.mostrarAlerta(
            'Historial actualizado correctamente.',
            'success'
          );
        },
        error:error=>{
          console.error('Error al actualizar historial:',error);

          this.mostrarAlerta(
            'No se ha podido actualizar el historial.',
            'danger'
          );
        }
      });
  }

  abrirModalEliminarHistorial(id:number):void{
    this.historialEliminarId.set(id);
  }

  cerrarModalEliminarHistorial():void{
    this.historialEliminarId.set(null);
  }

  confirmarEliminarHistorial():void{
    const id=this.historialEliminarId();

    if(id===null){
      return;
    }

    this.historialService
      .eliminarHistorial(this.clienteId,id)
      .subscribe({
        next:()=>{
          this.cerrarModalEliminarHistorial();
          this.cargarHistorial();

          this.mostrarAlerta(
            'Historial eliminado correctamente.',
            'success'
          );
        },
        error:error=>{
          console.error('Error al eliminar historial:',error);
          this.cerrarModalEliminarHistorial();

          this.mostrarAlerta(
            'No se ha podido eliminar el historial.',
            'danger'
          );
        }
      });
  }

  cancelarEdicionHistorial():void{
    this.historialEditandoId.set(null);
    this.limpiarFormulario();
  }

  limpiarFormulario():void{
    this.nuevoHistorial=this.crearHistorialVacio();
    this.changeDetector.markForCheck();
  }

  private crearHistorialVacio():HistorialClienteFormulario{
    return{
      fecha:null,
      servicioId:null,
      tecnica:'',
      colorAplicado:'',
      productosAplicados:'',
      observaciones:'',
      fotoAntes:null,
      fotoDespues:null
    };
  }

  private validarHistorial():boolean{
    const tecnica=this.nuevoHistorial.tecnica.trim();
    const color=this.nuevoHistorial.colorAplicado.trim();
    const productos=this.nuevoHistorial.productosAplicados.trim();
    const observaciones=this.nuevoHistorial.observaciones.trim();

    if(tecnica.length>100){
      this.mostrarAlerta(
        'La técnica no puede superar los 100 caracteres.',
        'danger'
      );
      return false;
    }

    if(color.length>150){
      this.mostrarAlerta(
        'El color aplicado no puede superar los 150 caracteres.',
        'danger'
      );
      return false;
    }

    if(productos.length>255){
      this.mostrarAlerta(
        'Los productos aplicados no pueden superar los 255 caracteres.',
        'danger'
      );
      return false;
    }

    if(observaciones.length>500){
      this.mostrarAlerta(
        'Las observaciones no pueden superar los 500 caracteres.',
        'danger'
      );
      return false;
    }

    return true;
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
}