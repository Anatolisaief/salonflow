import {inject,Injectable} from '@angular/core';
import {HttpClient,HttpHeaders} from '@angular/common/http';
import {Observable} from 'rxjs';
import {PerfilResponse} from '../models/perfil';

@Injectable({
  providedIn:'root'
})
export class AuthService{
  private http=inject(HttpClient);
  private readonly apiUrl='http://localhost:8080';

  login(username:string,password:string):Observable<string>{
    const body=new URLSearchParams();

    body.set('username',username);
    body.set('password',password);

    return this.http.post(
      `${this.apiUrl}/login`,
      body.toString(),
      {
        headers:new HttpHeaders({
          'Content-Type':'application/x-www-form-urlencoded'
        }),
        withCredentials:true,
        responseType:'text'
      }
    );
  }

  obtenerUsuarioActual():Observable<PerfilResponse>{
    return this.http.get<PerfilResponse>(
      `${this.apiUrl}/auth/me`,
      {withCredentials:true}
    );
  }

  logout():Observable<string>{
    return this.http.post(
      `${this.apiUrl}/logout`,
      null,
      {
        withCredentials:true,
        responseType:'text'
      }
    );
  }
}