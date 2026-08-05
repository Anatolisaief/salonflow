import {Servicio} from './servicio';

export interface Promocion{
  id:number;
  nombre:string;
  descripcion:string;
  fechaInicio:string;
  fechaFin:string;
  descuento:number;
  servicios:Servicio[];
}

export interface PromocionFormulario{
  nombre:string;
  descripcion:string;
  fechaInicio:string;
  fechaFin:string;
  descuento:number;
  serviciosIds:number[];
}