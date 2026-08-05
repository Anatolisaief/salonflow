export interface UsuarioRequest{
  username:string;
  password:string;
  rol:'ADMIN'|'EMPLEADO';
  empleadoId:number|null;
}