import { TestBed } from '@angular/core/testing';

import { HistorialCliente } from './historial-cliente';

describe('HistorialCliente', () => {
  let service: HistorialCliente;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(HistorialCliente);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
