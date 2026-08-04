import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Servicio, ServicioFormulario } from '../models/servicio';

@Injectable({
  providedIn: 'root'
})
export class ServicioService {

  private http = inject(HttpClient);

  private readonly apiUrl = 'http://localhost:8080/servicios';

  getServicios(): Observable<Servicio[]> {
    return this.http.get<Servicio[]>(this.apiUrl, {
      withCredentials: true
    });
  }

  getServicio(id: number): Observable<Servicio> {
    return this.http.get<Servicio>(`${this.apiUrl}/${id}`, {
      withCredentials: true
    });
  }

  crearServicio(servicio: ServicioFormulario): Observable<Servicio> {
    return this.http.post<Servicio>(this.apiUrl, servicio, {
      withCredentials: true
    });
  }

  actualizarServicio(
    id: number,
    servicio: ServicioFormulario
  ): Observable<Servicio> {
    return this.http.put<Servicio>(
      `${this.apiUrl}/${id}`,
      servicio,
      {
        withCredentials: true
      }
    );
  }

  eliminarServicio(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${id}`,
      {
        withCredentials: true
      }
    );
  }
}