package com.anatoli.salonea.repository;

import com.anatoli.salonea.model.HistorialCliente;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface HistorialClienteRepository extends JpaRepository<HistorialCliente,Long>{
    List<HistorialCliente> findByClienteIdOrderByFechaDesc(Long clienteId);
}