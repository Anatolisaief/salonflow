export interface Producto{
  id:number;
  nombre:string;
  marca:string;
  precio:number;
  stock:number;
}

export type ProductoFormulario=Omit<Producto,'id'>;