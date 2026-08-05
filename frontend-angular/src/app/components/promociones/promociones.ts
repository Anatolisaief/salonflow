import {
  ChangeDetectorRef,
  Component,
  inject,
  OnInit,
  signal
} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {PromocionService} from '../../services/promocion';
import {ServicioService} from '../../services/servicio';
import {
  Promocion,
  PromocionFormulario
} from '../../models/promocion';
import {Servicio} from '../../models/servicio';

@Component({
  selector:'app-promociones',
  imports:[FormsModule],
  templateUrl:'./promociones.html',
  styleUrl:'./promociones.css'
})
export class Promociones implements OnInit{
  private promocionService=inject(PromocionService);
  private servicioService=inject(ServicioService);
  private changeDetector=inject(ChangeDetectorRef);

  promociones=signal<Promocion[]>([]);
  servicios=signal<Servicio[]>([]);

  promocionEditandoId=signal<number|null>(null);
  promocionEliminarId=signal<number|null>(null);

  paginaActual=signal(1);
  readonly elementosPorPagina=10;

  mensaje=signal<string|null>(null);
  tipoAlerta=signal<'success'|'danger'|'warning'>('success');

  nuevaPromocion:PromocionFormulario=this.crearPromocionVacia();

  ngOnInit():void{
    this.cargarServicios();
    this.cargarPromociones();
  }

  cargarPromociones():void{
    this.promocionService.getPromociones().subscribe({
      next:promociones=>{
        const promocionesOrdenadas=[...promociones]
          .sort((a,b)=>a.id-b.id);

        this.promociones.set(promocionesOrdenadas);
        this.paginaActual.set(1);
      },
      error:error=>{
        console.error('Error al cargar promociones:',error);

        this.mostrarAlerta(
          'Ha ocurrido un error al cargar las promociones.',
          'danger'
        );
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

        this.mostrarAlerta(
          'Ha ocurrido un error al cargar los servicios.',
          'danger'
        );
      }
    });
  }

  guardarPromocion():void{
    if(!this.validarPromocion()){
      return;
    }

    const id=this.promocionEditandoId();

    if(id===null){
      this.crearPromocion();
    }else{
      this.actualizarPromocion(id);
    }
  }

  private crearPromocion():void{
    this.promocionService
      .crearPromocion(this.nuevaPromocion)
      .subscribe({
        next:()=>{
          this.limpiarFormulario();
          this.cargarPromociones();

          this.mostrarAlerta(
            'Promoción creada correctamente.',
            'success'
          );
        },
        error:error=>{
          console.error('Error al crear promoción:',error);

          this.mostrarAlerta(
            'No se ha podido crear la promoción.',
            'danger'
          );
        }
      });
  }

  editarPromocion(promocion:Promocion):void{
    this.promocionEditandoId.set(promocion.id);

    this.nuevaPromocion={
      nombre:promocion.nombre,
      descripcion:promocion.descripcion,
      fechaInicio:promocion.fechaInicio,
      fechaFin:promocion.fechaFin,
      descuento:promocion.descuento,
      serviciosIds:promocion.servicios.map(servicio=>servicio.id)
    };

    this.changeDetector.markForCheck();

    window.scrollTo({
      top:0,
      behavior:'smooth'
    });
  }

  private actualizarPromocion(id:number):void{
    this.promocionService
      .actualizarPromocion(id,this.nuevaPromocion)
      .subscribe({
        next:()=>{
          this.cancelarEdicion();
          this.cargarPromociones();

          this.mostrarAlerta(
            'Promoción actualizada correctamente.',
            'success'
          );
        },
        error:error=>{
          console.error('Error al actualizar promoción:',error);

          this.mostrarAlerta(
            'No se ha podido actualizar la promoción.',
            'danger'
          );
        }
      });
  }

  abrirModalEliminar(id:number):void{
    this.promocionEliminarId.set(id);
  }

  cerrarModalEliminar():void{
    this.promocionEliminarId.set(null);
  }

  confirmarEliminar():void{
    const id=this.promocionEliminarId();

    if(id===null){
      return;
    }

    this.promocionService.eliminarPromocion(id).subscribe({
      next:()=>{
        this.cerrarModalEliminar();
        this.cargarPromociones();

        this.mostrarAlerta(
          'Promoción eliminada correctamente.',
          'success'
        );
      },
      error:error=>{
        console.error('Error al eliminar promoción:',error);
        this.cerrarModalEliminar();

        this.mostrarAlerta(
          'No se ha podido eliminar la promoción.',
          'danger'
        );
      }
    });
  }

  cancelarEdicion():void{
    this.promocionEditandoId.set(null);
    this.limpiarFormulario();
  }

  limpiarFormulario():void{
    this.nuevaPromocion=this.crearPromocionVacia();
    this.changeDetector.markForCheck();
  }

  private crearPromocionVacia():PromocionFormulario{
    return{
      nombre:'',
      descripcion:'',
      fechaInicio:'',
      fechaFin:'',
      descuento:0,
      serviciosIds:[]
    };
  }

  servicioSeleccionado(id:number):boolean{
    return this.nuevaPromocion.serviciosIds.includes(id);
  }

  cambiarServicio(id:number,event:Event):void{
    const seleccionado=(event.target as HTMLInputElement).checked;

    if(seleccionado){
      if(!this.nuevaPromocion.serviciosIds.includes(id)){
        this.nuevaPromocion.serviciosIds=[
          ...this.nuevaPromocion.serviciosIds,
          id
        ];
      }
    }else{
      this.nuevaPromocion.serviciosIds=
        this.nuevaPromocion.serviciosIds.filter(
          servicioId=>servicioId!==id
        );
    }
  }

  private validarPromocion():boolean{
    const nombre=this.nuevaPromocion.nombre.trim();
    const descripcion=this.nuevaPromocion.descripcion.trim();
    const descuento=Number(this.nuevaPromocion.descuento);

    if(nombre.length<2){
      this.mostrarAlerta(
        'El nombre debe tener al menos 2 caracteres.',
        'danger'
      );
      return false;
    }

    if(nombre.length>100){
      this.mostrarAlerta(
        'El nombre no puede superar los 100 caracteres.',
        'danger'
      );
      return false;
    }

    if(descripcion.length<5){
      this.mostrarAlerta(
        'La descripción debe tener al menos 5 caracteres.',
        'danger'
      );
      return false;
    }

    if(descripcion.length>255){
      this.mostrarAlerta(
        'La descripción no puede superar los 255 caracteres.',
        'danger'
      );
      return false;
    }

    if(!this.nuevaPromocion.fechaInicio){
      this.mostrarAlerta(
        'Selecciona la fecha de inicio.',
        'danger'
      );
      return false;
    }

    if(!this.nuevaPromocion.fechaFin){
      this.mostrarAlerta(
        'Selecciona la fecha de fin.',
        'danger'
      );
      return false;
    }

    if(
      this.nuevaPromocion.fechaInicio
      >this.nuevaPromocion.fechaFin
    ){
      this.mostrarAlerta(
        'La fecha de inicio no puede ser posterior a la fecha de fin.',
        'danger'
      );
      return false;
    }

    if(
      Number.isNaN(descuento)
      ||descuento<=0
      ||descuento>100
    ){
      this.mostrarAlerta(
        'El descuento debe ser mayor que 0 y no superar el 100%.',
        'danger'
      );
      return false;
    }

    if(this.nuevaPromocion.serviciosIds.length===0){
      this.mostrarAlerta(
        'Debes seleccionar al menos un servicio.',
        'danger'
      );
      return false;
    }

    return true;
  }

  nombresServicios(promocion:Promocion):string{
    return promocion.servicios
      .map(servicio=>servicio.nombre)
      .join(', ');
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

  promocionesPagina():Promocion[]{
    const inicio=
      (this.paginaActual()-1)*this.elementosPorPagina;

    return this.promociones().slice(
      inicio,
      inicio+this.elementosPorPagina
    );
  }

  totalPaginas():number{
    return Math.ceil(
      this.promociones().length
      /this.elementosPorPagina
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