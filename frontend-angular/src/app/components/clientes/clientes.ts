import { Component, inject, OnInit } from '@angular/core';
import { ClienteService } from '../../services/cliente';
import { Cliente } from '../../models/cliente';

@Component({
  selector: 'app-clientes',
  imports: [],
  templateUrl: './clientes.html',
  styleUrl: './clientes.css'
})
export class Clientes implements OnInit{

  private clienteService=inject(ClienteService);

  clientes:Cliente[]=[];

  ngOnInit():void{
    this.cargarClientes();
  }

  cargarClientes():void{
    this.clienteService.getClientes().subscribe({
      next:(clientes)=>{
        this.clientes=clientes;
        console.log('Clientes recibidos:',clientes);
      },
      error:(error)=>{
        console.error('Error al cargar clientes:',error);
      }
    });
  }
}