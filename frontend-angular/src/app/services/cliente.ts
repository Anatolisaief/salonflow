import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Cliente, ClienteFormulario } from '../models/cliente';

@Injectable({
  providedIn:'root'
})
export class ClienteService{
  private http=inject(HttpClient);
  private readonly apiUrl='http://localhost:8080/clientes';

  getClientes():Observable<Cliente[]>{
    return this.http.get<Cliente[]>(this.apiUrl,{
      withCredentials:true
    });
  }

  getCliente(id:number):Observable<Cliente>{
    return this.http.get<Cliente>(`${this.apiUrl}/${id}`,{
      withCredentials:true
    });
  }

  crearCliente(cliente:ClienteFormulario):Observable<Cliente>{
    return this.http.post<Cliente>(this.apiUrl,cliente,{
      withCredentials:true
    });
  }

  actualizarCliente(
    id:number,
    cliente:ClienteFormulario
  ):Observable<Cliente>{
    return this.http.put<Cliente>(
      `${this.apiUrl}/${id}`,
      cliente,
      {
        withCredentials:true
      }
    );
  }

  eliminarCliente(id:number):Observable<void>{
    return this.http.delete<void>(`${this.apiUrl}/${id}`,{
      withCredentials:true
    });
  }
}