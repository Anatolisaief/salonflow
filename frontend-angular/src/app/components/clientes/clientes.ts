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

  // Se ejecuta al iniciar el componente y carga la lista de clientes.
  ngOnInit():void{
    this.cargarClientes();
  }

  // Obtiene todos los clientes del backend, los ordena por ID
// y actualiza la lista mostrada en pantalla.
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

  // Valida el formulario y decide si se debe crear
// un cliente nuevo o actualizar uno existente.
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

// Envía al backend los datos del nuevo cliente y actualiza la lista.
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


  // Carga los datos del cliente seleccionado en el formulario
// para permitir su edición.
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


  // Envía al backend los nuevos datos del cliente que se está editando.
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


  // Guarda el ID del cliente seleccionado para mostrar
// el diálogo de confirmación de eliminación.
  abrirModalEliminar(id:number):void{
    this.clienteEliminarId.set(id);
  }

  // Cierra el diálogo de eliminación.
  cerrarModalEliminar():void{
    this.clienteEliminarId.set(null);
  }

  // Elimina el cliente seleccionado y actualiza la lista.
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


  // Cancela la edición actual y restablece el formulario.
  cancelarEdicion():void{
    this.clienteEditandoId.set(null);
    this.limpiarFormulario();
  }

  // Restablece todos los campos del formulario.
  limpiarFormulario():void{
    this.nuevoCliente=this.crearClienteVacio();
    this.changeDetector.markForCheck();
  }


  // Crea un objeto vacío con la estructura necesaria
// para el formulario de clientes.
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


  // Filtra los clientes según el tipo y el valor de búsqueda introducidos.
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

  // Elimina los filtros y vuelve a mostrar todos los clientes.
  mostrarTodos():void{
    this.textoBusqueda='';
    this.clientesFiltrados.set(this.clientes());
    this.paginaActual.set(1);
  }


  // Muestra una alerta, desplaza la página hacia ella
// y la oculta automáticamente después de 4 segundos.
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


// Devuelve únicamente los clientes correspondientes
// a la página actual de la paginación.
  clientesPagina():Cliente[]{
    const inicio=
      (this.paginaActual()-1)*this.elementosPorPagina;

    return this.clientesFiltrados().slice(
      inicio,
      inicio+this.elementosPorPagina
    );
  }


  // Calcula el número total de páginas necesarias.
  totalPaginas():number{
    return Math.ceil(
      this.clientesFiltrados().length/this.elementosPorPagina
    );
  }

  // Genera un array con los números de página disponibles.
  paginas():number[]{
    return Array.from(
      {length:this.totalPaginas()},
      (_,indice)=>indice+1
    );
  }


  // Cambia la página actual si el número indicado es válido.
  cambiarPagina(pagina:number):void{
    if(pagina>=1&&pagina<=this.totalPaginas()){
      this.paginaActual.set(pagina);
    }
  }

  // Comprueba que los datos introducidos cumplen
// las reglas de validación antes de enviarlos al backend.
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