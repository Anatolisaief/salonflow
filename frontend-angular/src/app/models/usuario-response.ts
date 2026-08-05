export interface UsuarioResponse{
  id:number;
  username:string;
  rol:'ADMIN'|'EMPLEADO';
  empleadoId:number|null;
  empleadoNombre:string|null;
}