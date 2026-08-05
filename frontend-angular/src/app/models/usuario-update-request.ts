export interface UsuarioUpdateRequest{
  username:string;
  password:string;
  rol:'ADMIN'|'EMPLEADO';
  empleadoId:number|null;
}