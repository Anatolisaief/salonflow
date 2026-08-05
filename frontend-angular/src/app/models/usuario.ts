import {Empleado} from './empleado';

export interface Usuario{
  id:number;
  username:string;
  password:string;
  rol:'ADMIN'|'EMPLEADO';
  empleado:Empleado|null;
}