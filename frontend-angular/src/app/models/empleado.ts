export interface Empleado{
  id:number;
  nombre:string;
  cargo:string;
  horaInicio:string;
  horaFin:string;
}

export type EmpleadoFormulario=Omit<Empleado,'id'>;