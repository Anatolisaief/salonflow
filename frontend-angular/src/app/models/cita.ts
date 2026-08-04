import {Cliente} from './cliente';
import {Empleado} from './empleado';
import {Servicio} from './servicio';

export type EstadoCita=
  |'PENDIENTE'
  |'CONFIRMADA'
  |'CANCELADA'
  |'REALIZADA';

export interface Cita{
  id:number;
  fechaHora:string;
  estado:EstadoCita;
  cliente:Cliente;
  empleado:Empleado;
  servicio:Servicio;
}

export interface CitaFormulario{
  fechaHora:string;
  estado:EstadoCita;
  clienteId:number;
  empleadoId:number;
  servicioId:number;
}