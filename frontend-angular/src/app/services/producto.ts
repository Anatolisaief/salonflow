import {inject,Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {
  Producto,
  ProductoFormulario
} from '../models/producto';

@Injectable({
  providedIn:'root'
})
export class ProductoService{
  private http=inject(HttpClient);
  private readonly apiUrl='http://localhost:8080/productos';

  getProductos():Observable<Producto[]>{
    return this.http.get<Producto[]>(this.apiUrl);
  }

  getProducto(id:number):Observable<Producto>{
    return this.http.get<Producto>(
      `${this.apiUrl}/${id}`
    );
  }

  crearProducto(
    producto:ProductoFormulario
  ):Observable<Producto>{
    return this.http.post<Producto>(
      this.apiUrl,
      producto
    );
  }

  actualizarProducto(
    id:number,
    producto:ProductoFormulario
  ):Observable<Producto>{
    return this.http.put<Producto>(
      `${this.apiUrl}/${id}`,
      producto
    );
  }

  eliminarProducto(id:number):Observable<void>{
    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );
  }

  buscarPorNombre(nombre:string):Observable<Producto[]>{
    return this.http.get<Producto[]>(
      `${this.apiUrl}/nombre/${encodeURIComponent(nombre)}`
    );
  }

  buscarPorMarca(marca:string):Observable<Producto[]>{
    return this.http.get<Producto[]>(
      `${this.apiUrl}/marca/${encodeURIComponent(marca)}`
    );
  }
}