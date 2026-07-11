package com.anatoli.salonflow.controller;

import com.anatoli.salonflow.model.Cita;
import com.anatoli.salonflow.repository.CitaRepository;
import com.anatoli.salonflow.repository.ClienteRepository;
import com.anatoli.salonflow.repository.EmpleadoRepository;
import com.anatoli.salonflow.repository.ServicioRepository;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import com.anatoli.salonflow.model.Cliente;
import com.anatoli.salonflow.model.Servicio;
import com.anatoli.salonflow.model.Empleado;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.security.access.prepost.PreAuthorize;
import java.util.List;

//gestiona las citas: listar, obtener una, crear, actualizar y eliminar
@RestController //la clase recibe peticiones HTTP y devuelve datos, normalmente JSON
@RequestMapping("/citas") //Todas las rutas empiezan por /citas
@PreAuthorize("hasAnyRole('ADMIN','EMPLEADO')") //Permite acceder a los métodos a usuarios con rol ADMIN o EMPLEADO
public class CitaController {

    //Repositorios
    private final CitaRepository citaRepository;
    private final ClienteRepository clienteRepository;
    private final ServicioRepository servicioRepository;
    private final EmpleadoRepository empleadoRepository;

    public CitaController(
            CitaRepository citaRepository,
            ClienteRepository clienteRepository,
            ServicioRepository servicioRepository,
            EmpleadoRepository empleadoRepository) {
        this.citaRepository = citaRepository;
        this.clienteRepository = clienteRepository;
        this.servicioRepository = servicioRepository;
        this.empleadoRepository = empleadoRepository;
    }

    //Devuelve todas las citas de la base de datos
    @GetMapping
    public List<Cita> listarCitas() {
        return citaRepository.findAll();
    }

    @GetMapping("/{id}")
    public Cita obtenerCitaPorId(@PathVariable Long id) {
        return citaRepository.findById(id).orElse(null);
    }

    @PostMapping
    public Cita crearCita(@Valid @RequestBody CitaRequest request) {//@RequestBody convierte el JSON recibido en un objeto CitaRequest

        //Obtiene el id del cliente enviado en el request y lo busca
        Cliente cliente = clienteRepository.findById(request.getClienteId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "El cliente no existe."
                ));

        Servicio servicio = servicioRepository.findById(request.getServicioId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "El servicio no existe."
                ));

        Empleado empleado = empleadoRepository.findById(request.getEmpleadoId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "El empleado no existe."
                ));

        //Comprueba si ese empleado ya tiene una cita exactamente en esa fecha y hora.
        if (citaRepository.existsByEmpleadoIdAndFechaHora(
                request.getEmpleadoId(),
                request.getFechaHora())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "El empleado ya tiene una cita en esa fecha y hora."
            );
        }

        Cita cita = new Cita();//Crea una cita vacía
        cita.setFechaHora(request.getFechaHora());
        cita.setEstado(request.getEstado());
        cita.setCliente(cliente);
        cita.setServicio(servicio);
        cita.setEmpleado(empleado);

        return citaRepository.save(cita); //Guarda la cita y la devuelve
    }


    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')") //Solo los administradores pueden eliminar citas
    public void eliminarCita(@PathVariable Long id) {
        citaRepository.deleteById(id);
    }

    @PutMapping("/{id}")
    public Cita actualizarCita(
            @PathVariable Long id,
            @Valid @RequestBody CitaRequest request) {

        Cita cita = citaRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "La cita no existe."
                ));

        Cliente cliente = clienteRepository.findById(request.getClienteId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "El cliente no existe."
                ));

        Servicio servicio = servicioRepository.findById(request.getServicioId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "El servicio no existe."
                ));

        Empleado empleado = empleadoRepository.findById(request.getEmpleadoId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "El empleado no existe."
                ));

        //un empleado no puede tener dos citas a la misma hora
        boolean cambiaEmpleadoOFecha =
                !cita.getEmpleado().getId().equals(request.getEmpleadoId())
                        || !cita.getFechaHora().equals(request.getFechaHora());

        //Solo busca conflictos si ha cambiado el empleado o la fecha
        if(cambiaEmpleadoOFecha &&
                citaRepository.existsByEmpleadoIdAndFechaHoraAndIdNot(
                        request.getEmpleadoId(),
                        request.getFechaHora(),
                        id)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "El empleado ya tiene otra cita en esa fecha y hora."
            );
        }

        //Actualizar campos
        cita.setFechaHora(request.getFechaHora());
        cita.setEstado(request.getEstado());
        cita.setCliente(cliente);
        cita.setServicio(servicio);
        cita.setEmpleado(empleado);

        return citaRepository.save(cita);
    }
}