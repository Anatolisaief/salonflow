import {
  ChangeDetectorRef,
  Component,
  inject,
  OnInit,
  signal
} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {RouterLink} from '@angular/router';
import {ClienteService} from '../../services/cliente';
import {Cliente, ClienteFormulario} from '../../models/cliente';

@Component({
  selector:'app-clientes',
  imports:[FormsModule,RouterLink],
  templateUrl:'./clientes.html',
  styleUrl:'./clientes.css'
})
export class Clientes implements OnInit{
  private clienteService=inject(ClienteService);
  private changeDetector=inject(ChangeDetectorRef);

  clientes=signal<Cliente[]>([]);
  clientesFiltrados=signal<Cliente[]>([]);

  clienteEditandoId=signal<number|null>(null);
  clienteEliminarId=signal<number|null>(null);

  paginaActual=signal(1);
  readonly elementosPorPagina=10;

  tipoBusqueda='nombre';
  textoBusqueda='';

  mensaje=signal<string|null>(null);
  tipoAlerta=signal<'success'|'danger'|'warning'>('success');

  nuevoCliente:ClienteFormulario=this.crearClienteVacio();

  ngOnInit():void{
    this.cargarClientes();
  }

  cargarClientes():void{
    this.clienteService.getClientes().subscribe({
      next:clientes=>{
        const clientesOrdenados=[...clientes].sort((a,b)=>a.id-b.id);

        this.clientes.set(clientesOrdenados);
        this.clientesFiltrados.set(clientesOrdenados);
        this.paginaActual.set(1);
      },
      error:error=>{
        console.error('Error al cargar clientes:',error);
        this.mostrarAlerta(
          'Ha ocurrido un error al cargar los clientes.',
          'danger'
        );
      }
    });
  }

  guardarCliente():void{
  if(!this.validarCliente()){
    return;
  }

  const id=this.clienteEditandoId();

  if(id===null){
    this.crearCliente();
  }else{
    this.actualizarCliente(id);
  }
}

  private crearCliente():void{
    this.clienteService.crearCliente(this.nuevoCliente).subscribe({
      next:()=>{
        this.limpiarFormulario();
        this.cargarClientes();
        this.mostrarAlerta(
          'Cliente creado correctamente.',
          'success'
        );
      },
      error:error=>{
        console.error('Error al crear cliente:',error);
        this.mostrarAlerta(
          'No se ha podido crear el cliente.',
          'danger'
        );
      }
    });
  }

  editarCliente(cliente:Cliente):void{
    this.clienteEditandoId.set(cliente.id);

    this.nuevoCliente={
      nombre:cliente.nombre,
      telefono:cliente.telefono,
      email:cliente.email,
      fechaNacimiento:cliente.fechaNacimiento,
      alergias:cliente.alergias,
      observaciones:cliente.observaciones
    };

    this.changeDetector.markForCheck();

    window.scrollTo({
      top:0,
      behavior:'smooth'
    });
  }

  private actualizarCliente(id:number):void{
    this.clienteService
      .actualizarCliente(id,this.nuevoCliente)
      .subscribe({
        next:()=>{
          this.cancelarEdicion();
          this.cargarClientes();
          this.mostrarAlerta(
            'Cliente actualizado correctamente.',
            'success'
          );
        },
        error:error=>{
          console.error('Error al actualizar cliente:',error);
          this.mostrarAlerta(
            'No se ha podido actualizar el cliente.',
            'danger'
          );
        }
      });
  }

  abrirModalEliminar(id:number):void{
    this.clienteEliminarId.set(id);
  }

  cerrarModalEliminar():void{
    this.clienteEliminarId.set(null);
  }

  confirmarEliminar():void{
    const id=this.clienteEliminarId();

    if(id===null){
      return;
    }

    this.clienteService.eliminarCliente(id).subscribe({
      next:()=>{
        this.cerrarModalEliminar();
        this.cargarClientes();
        this.mostrarAlerta(
          'Cliente eliminado correctamente.',
          'success'
        );
      },
      error:error=>{
        console.error('Error al eliminar cliente:',error);
        this.cerrarModalEliminar();
        this.mostrarAlerta(
          'No se puede eliminar este cliente porque tiene datos relacionados.',
          'danger'
        );
      }
    });
  }

  cancelarEdicion():void{
    this.clienteEditandoId.set(null);
    this.limpiarFormulario();
  }

  limpiarFormulario():void{
    this.nuevoCliente=this.crearClienteVacio();
    this.changeDetector.markForCheck();
  }

  private crearClienteVacio():ClienteFormulario{
    return{
      nombre:'',
      telefono:'',
      email:'',
      fechaNacimiento:null,
      alergias:'',
      observaciones:''
    };
  }

  buscarClientes():void{
    const valor=this.textoBusqueda.trim().toLowerCase();

    if(valor===''){
      this.mostrarTodos();
      return;
    }

    const resultado=this.clientes().filter(cliente=>{
      switch(this.tipoBusqueda){
        case'id':
          return String(cliente.id)===valor;
        case'nombre':
          return cliente.nombre.toLowerCase().includes(valor);
        case'telefono':
          return cliente.telefono.includes(valor);
        case'email':
          return cliente.email.toLowerCase().includes(valor);
        default:
          return false;
      }
    });

    this.clientesFiltrados.set(resultado);
    this.paginaActual.set(1);

    if(resultado.length===0){
      this.mostrarAlerta(
        'No se encontraron clientes.',
        'warning'
      );
    }
  }

  mostrarTodos():void{
    this.textoBusqueda='';
    this.clientesFiltrados.set(this.clientes());
    this.paginaActual.set(1);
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
  },4000);
}

  clientesPagina():Cliente[]{
    const inicio=
      (this.paginaActual()-1)*this.elementosPorPagina;

    return this.clientesFiltrados().slice(
      inicio,
      inicio+this.elementosPorPagina
    );
  }

  totalPaginas():number{
    return Math.ceil(
      this.clientesFiltrados().length/this.elementosPorPagina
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

  private validarCliente():boolean{
  const nombre=this.nuevoCliente.nombre.trim();
  const telefono=this.nuevoCliente.telefono.trim();
  const email=this.nuevoCliente.email.trim();
  const alergias=this.nuevoCliente.alergias?.trim() ?? '';
  const observaciones=this.nuevoCliente.observaciones?.trim() ?? '';

  if(nombre.length<2){
    this.mostrarAlerta(
      'El nombre debe tener al menos 2 caracteres.',
      'danger'
    );
    return false;
  }

  if(nombre.length>50){
    this.mostrarAlerta(
      'El nombre no puede superar los 50 caracteres.',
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

  if(!/^[0-9]{9}$/.test(telefono)){
    this.mostrarAlerta(
      'El teléfono debe tener exactamente 9 números.',
      'danger'
    );
    return false;
  }

  if(email.length>100||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
    this.mostrarAlerta(
      'Introduce un email válido.',
      'danger'
    );
    return false;
  }

  if(alergias.length>255){
    this.mostrarAlerta(
      'Las alergias no pueden superar los 255 caracteres.',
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
}