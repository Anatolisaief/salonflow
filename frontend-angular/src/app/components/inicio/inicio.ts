import {Component,inject,OnInit,signal} from '@angular/core';
import {RouterLink} from '@angular/router';
import {ClienteService} from '../../services/cliente';
import {EmpleadoService} from '../../services/empleado';
import {ServicioService} from '../../services/servicio';
import {CitaService} from '../../services/cita';
import {ProductoService} from '../../services/producto';
import {PromocionService} from '../../services/promocion';
import {Cita} from '../../models/cita';
import {Producto} from '../../models/producto';
import {Promocion} from '../../models/promocion';
import {NgClass} from '@angular/common';

@Component({
  selector:'app-inicio',
  imports:[RouterLink,NgClass],
  templateUrl:'./inicio.html',
  styleUrl:'./inicio.css'
})
export class Inicio implements OnInit{

  private clienteService=inject(ClienteService);
  private empleadoService=inject(EmpleadoService);
  private servicioService=inject(ServicioService);
  private citaService=inject(CitaService);
  private productoService=inject(ProductoService);
  private promocionService=inject(PromocionService);

  totalClientes=signal(0);
  totalEmpleados=signal(0);
  totalServicios=signal(0);
  totalCitas=signal(0);
  totalProductos=signal(0);
  totalPromociones=signal(0);

  proximasCitas=signal<Cita[]>([]);
  productosStockBajo=signal<Producto[]>([]);
  promocionesActivas=signal<Promocion[]>([]);

  ngOnInit():void{
    this.cargarClientes();
    this.cargarEmpleados();
    this.cargarServicios();
    this.cargarCitas();
    this.cargarProductos();
    this.cargarPromociones();
  }

  cargarClientes():void{
    this.clienteService.getClientes().subscribe({
      next:clientes=>{
        this.totalClientes.set(clientes.length);
      },
      error:error=>{
        console.error('Error al cargar clientes:',error);
      }
    });
  }

  cargarEmpleados():void{
    this.empleadoService.getEmpleados().subscribe({
      next:empleados=>{
        this.totalEmpleados.set(empleados.length);
      },
      error:error=>{
        console.error('Error al cargar empleados:',error);
      }
    });
  }

  cargarServicios():void{
    this.servicioService.getServicios().subscribe({
      next:servicios=>{
        this.totalServicios.set(servicios.length);
      },
      error:error=>{
        console.error('Error al cargar servicios:',error);
      }
    });
  }

  cargarCitas():void{
    this.citaService.getCitas().subscribe({
      next:citas=>{
        this.totalCitas.set(citas.length);

        const ahora=new Date();

        const proximas=[...citas]
          .filter(cita=>new Date(cita.fechaHora)>=ahora)
          .sort(
            (a,b)=>
              new Date(a.fechaHora).getTime()
              -new Date(b.fechaHora).getTime()
          )
          .slice(0,5);

        this.proximasCitas.set(proximas);
      },
      error:error=>{
        console.error('Error al cargar citas:',error);
      }
    });
  }

  cargarProductos():void{
    this.productoService.getProductos().subscribe({
      next:productos=>{
        this.totalProductos.set(productos.length);

        const stockBajo=[...productos]
          .filter(producto=>producto.stock<=5)
          .sort((a,b)=>a.stock-b.stock);

        this.productosStockBajo.set(stockBajo);
      },
      error:error=>{
        console.error('Error al cargar productos:',error);
      }
    });
  }

  cargarPromociones():void{
    this.promocionService.getPromociones().subscribe({
      next:promociones=>{
        this.totalPromociones.set(promociones.length);

        const hoy=new Date();

        const activas=promociones.filter(promocion=>{
          const inicio=new Date(promocion.fechaInicio);
          const fin=new Date(promocion.fechaFin);

          return inicio<=hoy&&fin>=hoy;
        });

        this.promocionesActivas.set(activas);
      },
      error:error=>{
        console.error('Error al cargar promociones:',error);
      }
    });
  }

  formatearFecha(fechaHora:string):string{
    return new Date(fechaHora).toLocaleString('es-ES',{
      dateStyle:'short',
      timeStyle:'short'
    });
  }

  claseEstado(estado:string):string{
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

  claseStock(stock:number):string{
    if(stock<=2){
      return 'badge-stock-rojo';
    }

    if(stock<=5){
      return 'badge-stock-naranja';
    }

    return 'badge-stock-verde';
  }
}