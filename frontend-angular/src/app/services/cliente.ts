import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Cliente } from '../models/cliente';

@Injectable({
  providedIn: 'root'
})
export class ClienteService {

  private http = inject(HttpClient);

  private readonly apiUrl = 'http://localhost:8080/clientes';

  getClientes():Observable<Cliente[]>{
  return this.http.get<Cliente[]>(this.apiUrl,{
    withCredentials:true
  });
}

}