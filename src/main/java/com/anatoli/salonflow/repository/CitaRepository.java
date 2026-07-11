package com.anatoli.salonflow.repository;

import com.anatoli.salonflow.model.Cita;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;

@Repository //Indica que esta interfaz pertenece a la capa de acceso a datos
public interface CitaRepository extends JpaRepository<Cita, Long> {
    //comprueba si un empleado ya tiene una cita en una fecha y hora concretas.
    boolean existsByEmpleadoIdAndFechaHora(Long empleadoId, LocalDateTime fechaHora);
    boolean existsByEmpleadoIdAndFechaHoraAndIdNot(
            Long empleadoId,
            LocalDateTime fechaHora,
            Long id
    );//hace la misma comprobación, pero ignora una cita concreta (normalmente la que se está editando).
    // Esto evita detectar la propia cita como si fuera un conflicto.
}