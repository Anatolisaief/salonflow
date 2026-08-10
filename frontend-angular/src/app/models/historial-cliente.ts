import {Servicio} from './servicio';

export interface HistorialCliente{
  id:number;
  fecha:string|null;
  servicio:Servicio|null;
  tecnica:string|null;
  colorAplicado:string|null;
  productosAplicados:string|null;
  observaciones:string|null;
  fotoAntes:string|null;
  fotoDespues:string|null;
}

export interface HistorialClienteFormulario{
  fecha:string|null;
  servicioId:number|null;
  tecnica:string;
  colorAplicado:string;
  productosAplicados:string;
  observaciones:string;
  fotoAntes:string|null;
  fotoDespues:string|null;
}