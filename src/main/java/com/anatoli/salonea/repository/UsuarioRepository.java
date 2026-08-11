package com.anatoli.salonflow.repository;

import com.anatoli.salonflow.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

//permite que Spring acceda a la tabla usuarios sin tener que escribir consultas SQL

public interface UsuarioRepository extends JpaRepository<Usuario,Long> {
    //Busca un usuario por su nombre
    Optional<Usuario> findByUsername(String username);//Devuelve un Optional<Usuario> porque puede ocurrir que el usuario no exista
    boolean existsByUsername(String username); //Comprueba si ya existe un usuario con ese nombre
    boolean existsByUsernameAndIdNot(String username, Long id);//Se utiliza al editar un usuario.
    boolean existsByEmpleadoId(Long empleadoId);//Comprueba si un empleado ya tiene un usuario asociado
    boolean existsByEmpleadoIdAndIdNot(Long empleadoId, Long id);//Hace lo mismo, pero al editar.
}