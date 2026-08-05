import {
  ChangeDetectorRef,
  Component,
  inject,
  OnInit,
  signal
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgClass } from '@angular/common';
import { ProductoService } from '../../services/producto';
import {
  Producto,
  ProductoFormulario
} from '../../models/producto';

@Component({
  selector: 'app-productos',
  imports: [FormsModule, NgClass],
  templateUrl: './productos.html',
  styleUrl: './productos.css'
})
export class Productos implements OnInit {
  private productoService = inject(ProductoService);
  private changeDetector = inject(ChangeDetectorRef);

  productos = signal<Producto[]>([]);
  productosFiltrados = signal<Producto[]>([]);

  productoEditandoId = signal<number | null>(null);
  productoEliminarId = signal<number | null>(null);

  paginaActual = signal(1);
  readonly elementosPorPagina = 10;

  tipoBusqueda = 'nombre';
  textoBusqueda = '';

  mensaje = signal<string | null>(null);
  tipoAlerta = signal<'success' | 'danger' | 'warning'>('success');

  nuevoProducto: ProductoFormulario = this.crearProductoVacio();

  ngOnInit(): void {
    this.cargarProductos();
  }

  cargarProductos(): void {
    this.productoService.getProductos().subscribe({
      next: productos => {
        const productosOrdenados = [...productos]
          .sort((a, b) => a.id - b.id);

        this.productos.set(productosOrdenados);
        this.productosFiltrados.set(productosOrdenados);
        this.paginaActual.set(1);
      },
      error: error => {
        console.error('Error al cargar productos:', error);

        this.mostrarAlerta(
          'Ha ocurrido un error al cargar los productos.',
          'danger'
        );
      }
    });
  }

  guardarProducto(): void {
    if (!this.validarProducto()) {
      return;
    }

    const id = this.productoEditandoId();

    if (id === null) {
      this.crearProducto();
    } else {
      this.actualizarProducto(id);
    }
  }

  private crearProducto(): void {
    this.productoService
      .crearProducto(this.nuevoProducto)
      .subscribe({
        next: () => {
          this.limpiarFormulario();
          this.cargarProductos();

          this.mostrarAlerta(
            'Producto creado correctamente.',
            'success'
          );
        },
        error: error => {
          console.error('Error al crear producto:', error);

          this.mostrarAlerta(
            'No se ha podido crear el producto.',
            'danger'
          );
        }
      });
  }

  editarProducto(producto: Producto): void {
    this.productoEditandoId.set(producto.id);

    this.nuevoProducto = {
      nombre: producto.nombre,
      marca: producto.marca,
      precio: producto.precio,
      stock: producto.stock
    };

    this.changeDetector.markForCheck();

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  private actualizarProducto(id: number): void {
    this.productoService
      .actualizarProducto(id, this.nuevoProducto)
      .subscribe({
        next: () => {
          this.cancelarEdicion();
          this.cargarProductos();

          this.mostrarAlerta(
            'Producto actualizado correctamente.',
            'success'
          );
        },
        error: error => {
          console.error('Error al actualizar producto:', error);

          this.mostrarAlerta(
            'No se ha podido actualizar el producto.',
            'danger'
          );
        }
      });
  }

  abrirModalEliminar(id: number): void {
    this.productoEliminarId.set(id);
  }

  cerrarModalEliminar(): void {
    this.productoEliminarId.set(null);
  }

  confirmarEliminar(): void {
    const id = this.productoEliminarId();

    if (id === null) {
      return;
    }

    this.productoService.eliminarProducto(id).subscribe({
      next: () => {
        this.cerrarModalEliminar();
        this.cargarProductos();

        this.mostrarAlerta(
          'Producto eliminado correctamente.',
          'success'
        );
      },
      error: error => {
        console.error('Error al eliminar producto:', error);
        this.cerrarModalEliminar();

        this.mostrarAlerta(
          'No se ha podido eliminar el producto.',
          'danger'
        );
      }
    });
  }

  cancelarEdicion(): void {
    this.productoEditandoId.set(null);
    this.limpiarFormulario();
  }

  limpiarFormulario(): void {
    this.nuevoProducto = this.crearProductoVacio();
    this.changeDetector.markForCheck();
  }

  private crearProductoVacio(): ProductoFormulario {
    return {
      nombre: '',
      marca: '',
      precio: 0,
      stock: 0
    };
  }

  buscarProductos(): void {
    const valor = this.normalizar(this.textoBusqueda);

    if (valor === '') {
      this.mostrarTodos();
      return;
    }

    const resultado = this.productos().filter(producto => {
      switch (this.tipoBusqueda) {
        case 'id':
          return String(producto.id) === valor;

        case 'nombre':
          return this.normalizar(producto.nombre)
            .includes(valor);

        case 'marca':
          return this.normalizar(producto.marca)
            .includes(valor);

        default:
          return false;
      }
    });

    this.productosFiltrados.set(resultado);
    this.paginaActual.set(1);

    if (resultado.length === 0) {
      this.mostrarAlerta(
        'No se encontraron productos.',
        'warning'
      );
    }
  }

  mostrarTodos(): void {
    this.textoBusqueda = '';
    this.productosFiltrados.set(this.productos());
    this.paginaActual.set(1);
  }

  private validarProducto(): boolean {
    const nombre = this.nuevoProducto.nombre.trim();
    const marca = this.nuevoProducto.marca.trim();
    const precio = Number(this.nuevoProducto.precio);
    const stock = Number(this.nuevoProducto.stock);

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

    if (marca.length < 2) {
      this.mostrarAlerta(
        'La marca debe tener al menos 2 caracteres.',
        'danger'
      );
      return false;
    }

    if (marca.length > 50) {
      this.mostrarAlerta(
        'La marca no puede superar los 50 caracteres.',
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

    if (!Number.isInteger(stock) || stock < 0) {
      this.mostrarAlerta(
        'El stock debe ser un número entero igual o mayor que 0.',
        'danger'
      );
      return false;
    }

    if (stock > 10000) {
      this.mostrarAlerta(
        'El stock no puede superar las 10000 unidades.',
        'danger'
      );
      return false;
    }

    return true;
  }

  claseStock(stock: number): string {
    if (stock <= 2) {
      return 'badge-stock-rojo';
    }

    if (stock <= 5) {
      return 'badge-stock-naranja';
    }

    return 'badge-stock-verde';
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

  productosPagina(): Producto[] {
    const inicio =
      (this.paginaActual() - 1) * this.elementosPorPagina;

    return this.productosFiltrados().slice(
      inicio,
      inicio + this.elementosPorPagina
    );
  }

  totalPaginas(): number {
    return Math.ceil(
      this.productosFiltrados().length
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
    if (pagina >= 1 && pagina <= this.totalPaginas()) {
      this.paginaActual.set(pagina);
    }
  }

  private normalizar(texto: string): string {
    return texto
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }
}