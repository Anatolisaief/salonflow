import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {PerfilResponse} from '../models/perfil';


@Injectable({
    providedIn:'root'
})
export class PerfilService{

    private http=inject(HttpClient);

    private apiUrl='http://localhost:8080/auth/me';

    
obtenerPerfil(): Observable<PerfilResponse> {
        return this.http.get<PerfilResponse>(
            this.apiUrl,
            {withCredentials:true}
        );
    }
}