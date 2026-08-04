import {inject,Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {Cita,CitaFormulario} from '../models/cita';

@Injectable({
  providedIn:'root'
})
export class CitaService{
  private http=inject(HttpClient);
  private readonly apiUrl='http://localhost:8080/citas';

  getCitas():Observable<Cita[]>{
    return this.http.get<Cita[]>(this.apiUrl,{
      withCredentials:true
    });
  }

  getCita(id:number):Observable<Cita>{
    return this.http.get<Cita>(`${this.apiUrl}/${id}`,{
      withCredentials:true
    });
  }

  crearCita(cita:CitaFormulario):Observable<Cita>{
    return this.http.post<Cita>(this.apiUrl,cita,{
      withCredentials:true
    });
  }

  actualizarCita(
    id:number,
    cita:CitaFormulario
  ):Observable<Cita>{
    return this.http.put<Cita>(
      `${this.apiUrl}/${id}`,
      cita,
      {withCredentials:true}
    );
  }

  eliminarCita(id:number):Observable<void>{
    return this.http.delete<void>(`${this.apiUrl}/${id}`,{
      withCredentials:true
    });
  }
}