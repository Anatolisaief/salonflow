export interface Servicio{
  id:number;
  nombre:string;
  precio:number;
  duracion:number;
}

export type ServicioFormulario=Omit<Servicio,'id'>;