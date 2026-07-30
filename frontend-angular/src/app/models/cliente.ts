export interface Cliente{
    id:number;
    nombre:string;
    telefono:string;
    email:string;
    fechaNacimiento:string | null;
    alergias:string | null;
    observaciones:string | null;
}