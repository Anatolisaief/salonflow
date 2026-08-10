import {inject,Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {
  HistorialCliente,
  HistorialClienteFormulario
} from '../models/historial-cliente';

@Injectable({
  providedIn:'root'
})
export class HistorialClienteService{
  private http=inject(HttpClient);
  private readonly apiUrl='http://localhost:8080/clientes';

  getHistorial(clienteId:number):Observable<HistorialCliente[]>{
    return this.http.get<HistorialCliente[]>(
      `${this.apiUrl}/${clienteId}/historial`
    );
  }

  getHistorialPorId(
    clienteId:number,
    historialId:number
  ):Observable<HistorialCliente>{
    return this.http.get<HistorialCliente>(
      `${this.apiUrl}/${clienteId}/historial/${historialId}`
    );
  }

  crearHistorial(
    clienteId:number,
    historial:HistorialClienteFormulario
  ):Observable<HistorialCliente>{
    return this.http.post<HistorialCliente>(
      `${this.apiUrl}/${clienteId}/historial`,
      historial
    );
  }

  actualizarHistorial(
    clienteId:number,
    historialId:number,
    historial:HistorialClienteFormulario
  ):Observable<HistorialCliente>{
    return this.http.put<HistorialCliente>(
      `${this.apiUrl}/${clienteId}/historial/${historialId}`,
      historial
    );
  }

  eliminarHistorial(
    clienteId:number,
    historialId:number
  ):Observable<void>{
    return this.http.delete<void>(
      `${this.apiUrl}/${clienteId}/historial/${historialId}`
    );
  }
}