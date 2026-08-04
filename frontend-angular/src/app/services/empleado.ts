import {inject,Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {Empleado,EmpleadoFormulario} from '../models/empleado';

@Injectable({
  providedIn:'root'
})
export class EmpleadoService{
  private http=inject(HttpClient);
  private readonly apiUrl='http://localhost:8080/empleados';

  getEmpleados():Observable<Empleado[]>{
    return this.http.get<Empleado[]>(this.apiUrl,{
      withCredentials:true
    });
  }

  getEmpleado(id:number):Observable<Empleado>{
    return this.http.get<Empleado>(`${this.apiUrl}/${id}`,{
      withCredentials:true
    });
  }

  crearEmpleado(empleado:EmpleadoFormulario):Observable<Empleado>{
    return this.http.post<Empleado>(this.apiUrl,empleado,{
      withCredentials:true
    });
  }

  actualizarEmpleado(
    id:number,
    empleado:EmpleadoFormulario
  ):Observable<Empleado>{
    return this.http.put<Empleado>(
      `${this.apiUrl}/${id}`,
      empleado,
      {withCredentials:true}
    );
  }

  eliminarEmpleado(id:number):Observable<void>{
    return this.http.delete<void>(`${this.apiUrl}/${id}`,{
      withCredentials:true
    });
  }
}