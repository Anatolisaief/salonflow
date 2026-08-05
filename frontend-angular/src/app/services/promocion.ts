import {inject,Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {
  Promocion,
  PromocionFormulario
} from '../models/promocion';

@Injectable({
  providedIn:'root'
})
export class PromocionService{
  private http=inject(HttpClient);
  private readonly apiUrl='http://localhost:8080/promociones';

  getPromociones():Observable<Promocion[]>{
    return this.http.get<Promocion[]>(this.apiUrl,{
      withCredentials:true
    });
  }

  getPromocion(id:number):Observable<Promocion>{
    return this.http.get<Promocion>(
      `${this.apiUrl}/${id}`,
      {withCredentials:true}
    );
  }

  crearPromocion(
    promocion:PromocionFormulario
  ):Observable<Promocion>{
    return this.http.post<Promocion>(
      this.apiUrl,
      promocion,
      {withCredentials:true}
    );
  }

  actualizarPromocion(
    id:number,
    promocion:PromocionFormulario
  ):Observable<Promocion>{
    return this.http.put<Promocion>(
      `${this.apiUrl}/${id}`,
      promocion,
      {withCredentials:true}
    );
  }

  eliminarPromocion(id:number):Observable<void>{
    return this.http.delete<void>(
      `${this.apiUrl}/${id}`,
      {withCredentials:true}
    );
  }
}