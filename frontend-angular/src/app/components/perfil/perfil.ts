import {Component, inject, signal} from '@angular/core';
import {PerfilService} from '../../services/perfil';
import {PerfilResponse} from '../../models/perfil';


@Component({
    selector:'app-perfil',
    standalone:true,
    imports:[],
    templateUrl:'./perfil.html',
    styleUrl:'./perfil.css'
})
export class PerfilComponent{

    private perfilService=inject(PerfilService);

    perfil = signal<PerfilResponse | null>(null);

    constructor(){
        this.cargarPerfil();
    }

    cargarPerfil():void{
        this.perfilService.obtenerPerfil().subscribe({
            next:perfil=>this.perfil.set(perfil),
            error:error=>console.error(error)
        });
    }
}