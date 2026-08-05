import {inject,Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {Usuario} from '../models/usuario';
import {UsuarioRequest} from '../models/usuario-request';
import {UsuarioUpdateRequest} from '../models/usuario-update-request';
import {UsuarioResponse} from '../models/usuario-response';

@Injectable({
  providedIn:'root'
})
export class UsuarioService{
  private http=inject(HttpClient);
  private readonly apiUrl='http://localhost:8080/usuarios';

  getUsuarios():Observable<UsuarioResponse[]>{
    return this.http.get<UsuarioResponse[]>(this.apiUrl,{
      withCredentials:true
    });
  }

  crearUsuario(usuario:UsuarioRequest):Observable<Usuario>{
    return this.http.post<Usuario>(
      this.apiUrl,
      usuario,
      {withCredentials:true}
    );
  }

  actualizarUsuario(
    id:number,
    usuario:UsuarioUpdateRequest
  ):Observable<Usuario>{
    return this.http.put<Usuario>(
      `${this.apiUrl}/${id}`,
      usuario,
      {withCredentials:true}
    );
  }

  eliminarUsuario(id:number):Observable<void>{
    return this.http.delete<void>(
      `${this.apiUrl}/${id}`,
      {withCredentials:true}
    );
  }
}