import {
  ChangeDetectorRef,
  Component,
  inject,
  OnInit,
  signal
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ServicioService } from '../../services/servicio';
import {
  Servicio,
  ServicioFormulario
} from '../../models/servicio';

@Component({
  selector: 'app-servicios',
  imports: [FormsModule],
  templateUrl: './servicios.html',
  styleUrl: './servicios.css'
})
export class Servicios implements OnInit {

  private servicioService = inject(ServicioService);
  private changeDetector = inject(ChangeDetectorRef);

  servicios = signal<Servicio[]>([]);
  serviciosFiltrados = signal<Servicio[]>([]);

  servicioEditandoId = signal<number | null>(null);
  servicioEliminarId = signal<number | null>(null);

  paginaActual = signal(1);
  readonly elementosPorPagina = 10;

  tipoBusqueda = 'nombre';
  textoBusqueda = '';

  mensaje = signal<string | null>(null);
  tipoAlerta = signal<'success' | 'danger' | 'warning'>('success');

  nuevoServicio: ServicioFormulario = this.crearServicioVacio();

  ngOnInit(): void {
    this.cargarServicios();
  }

  cargarServicios(): void {
    this.servicioService.getServicios().subscribe({
      next: servicios => {
        const serviciosOrdenados = [...servicios]
          .sort((a, b) => a.id - b.id);

        this.servicios.set(serviciosOrdenados);
        this.serviciosFiltrados.set(serviciosOrdenados);
        this.paginaActual.set(1);
      },
      error: error => {
        console.error('Error al cargar servicios:', error);

        this.mostrarAlerta(
          'Ha ocurrido un error al cargar los servicios.',
          'danger'
        );
      }
    });
  }

  guardarServicio(): void {
    if (!this.validarServicio()) {
      return;
    }

    const id = this.servicioEditandoId();

    if (id === null) {
      this.crearServicio();
    } else {
      this.actualizarServicio(id);
    }
  }

  private crearServicio(): void {
    this.servicioService
      .crearServicio(this.nuevoServicio)
      .subscribe({
        next: () => {
          this.limpiarFormulario();
          this.cargarServicios();

          this.mostrarAlerta(
            'Servicio creado correctamente.',
            'success'
          );
        },
        error: error => {
          console.error('Error al crear servicio:', error);

          this.mostrarAlerta(
            'No se ha podido crear el servicio.',
            'danger'
          );
        }
      });
  }

  editarServicio(servicio: Servicio): void {
    this.servicioEditandoId.set(servicio.id);

    this.nuevoServicio = {
      nombre: servicio.nombre,
      precio: servicio.precio,
      duracion: servicio.duracion
    };

    this.changeDetector.markForCheck();

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  private actualizarServicio(id: number): void {
    this.servicioService
      .actualizarServicio(id, this.nuevoServicio)
      .subscribe({
        next: () => {
          this.cancelarEdicion();
          this.cargarServicios();

          this.mostrarAlerta(
            'Servicio actualizado correctamente.',
            'success'
          );
        },
        error: error => {
          console.error('Error al actualizar servicio:', error);

          this.mostrarAlerta(
            'No se ha podido actualizar el servicio.',
            'danger'
          );
        }
      });
  }

  abrirModalEliminar(id: number): void {
    this.servicioEliminarId.set(id);
  }

  cerrarModalEliminar(): void {
    this.servicioEliminarId.set(null);
  }

  confirmarEliminar(): void {
    const id = this.servicioEliminarId();

    if (id === null) {
      return;
    }

    this.servicioService.eliminarServicio(id).subscribe({
      next: () => {
        this.cerrarModalEliminar();
        this.cargarServicios();

        this.mostrarAlerta(
          'Servicio eliminado correctamente.',
          'success'
        );
      },
      error: error => {
        console.error('Error al eliminar servicio:', error);

        this.cerrarModalEliminar();

        this.mostrarAlerta(
          'No se puede eliminar este servicio porque tiene datos relacionados.',
          'danger'
        );
      }
    });
  }

  cancelarEdicion(): void {
    this.servicioEditandoId.set(null);
    this.limpiarFormulario();
  }

  limpiarFormulario(): void {
    this.nuevoServicio = this.crearServicioVacio();
    this.changeDetector.markForCheck();
  }

  private crearServicioVacio(): ServicioFormulario {
    return {
      nombre: '',
      precio: 0,
      duracion: 0
    };
  }

  buscarServicios(): void {
    const valor = this.textoBusqueda.trim().toLowerCase();

    if (valor === '') {
      this.mostrarTodos();
      return;
    }

    const valorNumerico = Number(valor);

    const resultado = this.servicios().filter(servicio => {
      switch (this.tipoBusqueda) {
        case 'id':
          return String(servicio.id) === valor;

        case 'nombre':
          return servicio.nombre
            .toLowerCase()
            .includes(valor);

        case 'precio':
          return !Number.isNaN(valorNumerico)
            && servicio.precio <= valorNumerico;

        case 'duracion':
          return !Number.isNaN(valorNumerico)
            && servicio.duracion <= valorNumerico;

        default:
          return false;
      }
    });

    this.serviciosFiltrados.set(resultado);
    this.paginaActual.set(1);

    if (resultado.length === 0) {
      this.mostrarAlerta(
        'No se encontraron servicios.',
        'warning'
      );
    }
  }

  mostrarTodos(): void {
    this.textoBusqueda = '';
    this.serviciosFiltrados.set(this.servicios());
    this.paginaActual.set(1);
  }

  private validarServicio(): boolean {
    const nombre = this.nuevoServicio.nombre.trim();
    const precio = Number(this.nuevoServicio.precio);
    const duracion = Number(this.nuevoServicio.duracion);

    if (nombre.length < 2) {
      this.mostrarAlerta(
        'El nombre debe tener al menos 2 caracteres.',
        'danger'
      );
      return false;
    }

    if (nombre.length > 100) {
      this.mostrarAlerta(
        'El nombre no puede superar los 100 caracteres.',
        'danger'
      );
      return false;
    }

    if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñÜü0-9\s'.-]+$/.test(nombre)) {
      this.mostrarAlerta(
        'El nombre contiene caracteres no válidos.',
        'danger'
      );
      return false;
    }

    if (Number.isNaN(precio) || precio <= 0) {
      this.mostrarAlerta(
        'El precio debe ser mayor que 0.',
        'danger'
      );
      return false;
    }

    if (precio > 9999) {
      this.mostrarAlerta(
        'El precio no puede superar 9999 €.',
        'danger'
      );
      return false;
    }

    if (!Number.isInteger(duracion) || duracion <= 0) {
      this.mostrarAlerta(
        'La duración debe ser un número entero mayor que 0.',
        'danger'
      );
      return false;
    }

    if (duracion > 480) {
      this.mostrarAlerta(
        'La duración no puede superar los 480 minutos.',
        'danger'
      );
      return false;
    }

    return true;
  }

  mostrarAlerta(
    mensaje: string,
    tipo: 'success' | 'danger' | 'warning'
  ): void {
    this.mensaje.set(mensaje);
    this.tipoAlerta.set(tipo);

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });

    setTimeout(() => {
      this.mensaje.set(null);
    }, 5000);
  }

  serviciosPagina(): Servicio[] {
    const inicio =
      (this.paginaActual() - 1) * this.elementosPorPagina;

    return this.serviciosFiltrados().slice(
      inicio,
      inicio + this.elementosPorPagina
    );
  }

  totalPaginas(): number {
    return Math.ceil(
      this.serviciosFiltrados().length
      / this.elementosPorPagina
    );
  }

  paginas(): number[] {
    return Array.from(
      { length: this.totalPaginas() },
      (_, indice) => indice + 1
    );
  }

  cambiarPagina(pagina: number): void {
    if (
      pagina >= 1
      && pagina <= this.totalPaginas()
    ) {
      this.paginaActual.set(pagina);
    }
  }
}