import {Component,inject,OnInit,signal} from '@angular/core';
import {ActivatedRoute,RouterLink} from '@angular/router';
import {ClienteService} from '../../services/cliente';
import {Cliente} from '../../models/cliente';

@Component({
  selector:'app-cliente-detalle',
  imports:[RouterLink],
  templateUrl:'./cliente-detalle.html',
  styleUrl:'./cliente-detalle.css'
})
export class ClienteDetalle implements OnInit{
  private route=inject(ActivatedRoute);
  private clienteService=inject(ClienteService);

  cliente=signal<Cliente|null>(null);
  error=signal(false);

  ngOnInit():void{
    const id=Number(this.route.snapshot.paramMap.get('id'));

    this.clienteService.getCliente(id).subscribe({
      next:cliente=>this.cliente.set(cliente),
      error:error=>{
        console.error(error);
        this.error.set(true);
      }
    });
  }
}