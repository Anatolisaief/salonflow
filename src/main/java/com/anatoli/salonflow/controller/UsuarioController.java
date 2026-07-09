package com.anatoli.salonflow.controller;

import com.anatoli.salonflow.model.Empleado;
import com.anatoli.salonflow.model.Usuario;
import com.anatoli.salonflow.repository.EmpleadoRepository;
import com.anatoli.salonflow.repository.UsuarioRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;


@RestController
@RequestMapping("/usuarios")
@PreAuthorize("hasRole('ADMIN')")//Solo los administradores pueden acceder a estos métodos.
public class UsuarioController{

    private final UsuarioRepository usuarioRepository;
    private final EmpleadoRepository empleadoRepository;
    private final PasswordEncoder passwordEncoder;

    public UsuarioController(
            UsuarioRepository usuarioRepository,
            EmpleadoRepository empleadoRepository,
            PasswordEncoder passwordEncoder){
        this.usuarioRepository=usuarioRepository;
        this.empleadoRepository=empleadoRepository;
        this.passwordEncoder=passwordEncoder;
    }


    //Devuelve todos los usuarios, pero usando UsuarioResponse(no devuelve la contraseña)
    @GetMapping
    public List<UsuarioResponse> listarUsuarios(){

        return usuarioRepository.findAll()//Obtiene todos los usuarios de la base de datos.
                .stream()//recorre una colección para realizar operaciones sobre todos sus elementos
                .map(this::convertirAResponse)//Por cada elemento, crea otro elemento
                .toList();//lo convierte otra vez en una lista
    }

    @PostMapping
    public Usuario crearUsuario(@Valid @RequestBody UsuarioRequest request){
        //Coge el username del request y elimina espacios al principio y al final
        String username=request.getUsername().trim();

        //Comprueba si ya existe un usuario con ese nombre
        if(usuarioRepository.existsByUsername(username)){
            //no permite crear dos usuarios con el mismo username
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Ya existe un usuario con ese nombre."
            );
        }

        //decide si el usuario estará asociado a un empleado o no.
        Empleado empleado = request.getEmpleadoId() == null
                ? null
                : empleadoRepository.findById(request.getEmpleadoId())//Si empleadoId viene vacío, empleado será null
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "El empleado no existe."
                ));//Si viene un empleadoId, pero no existe en la base de datos, lanza error

        //Comprueba dos cosas:
        //1. Que el usuario sí está asociado a un empleado.
        //2. Que ese empleado no tenga ya otro usuario asociado.
        if(empleado!=null && usuarioRepository.existsByEmpleadoId(empleado.getId())){
            throw new ResponseStatusException(//Si ese empleado ya tiene usuario, lanza error
                    HttpStatus.BAD_REQUEST,
                    "Este empleado ya tiene un usuario asociado."
            );
        }

        //Crea un nuevo objeto Usuario vacío
        Usuario usuario=new Usuario();
        usuario.setUsername(username);
        usuario.setPassword(passwordEncoder.encode(request.getPassword()));//Guarda la contraseña cifrada, no en texto normal.
        usuario.setRol(request.getRol());
        usuario.setEmpleado(empleado);
        //Guarda el usuario en la base de datos y lo devuelve
        return usuarioRepository.save(usuario);
    }

    @PutMapping("/{id}")
    public Usuario actualizarUsuario(
            @PathVariable Long id,//Obtiene el id de la URL
            //Recibe los nuevos datos enviados en el JSON y los valida
            @Valid @RequestBody UsuarioUpdateRequest request){

        //Elimina los espacios del username
        String username=request.getUsername().trim();

        //¿Existe otro usuario con ese username pero con un id distinto?
        if(usuarioRepository.existsByUsernameAndIdNot(username,id)){
            //No permite duplicar usernames
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Ya existe un usuario con ese nombre."
            );
        }

        Empleado empleado = request.getEmpleadoId() == null
                ? null
                : empleadoRepository.findById(request.getEmpleadoId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "El empleado no existe."
                ));//Si llega un id lo busca en la base de datos y si no lo encuentra lanza un error

        //Comprobar que otro usuario no use ese empleado
        if(empleado!=null && usuarioRepository.existsByEmpleadoIdAndIdNot(empleado.getId(),id)){
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Este empleado ya tiene otro usuario asociado."
            );
        }

        //Busca el usuario que quieres modificar
        return usuarioRepository.findById(id).map(usuario -> {//Si el usuario existe, ejecuta este bloque.
            //actualiza:
            usuario.setUsername(username);
            usuario.setRol(request.getRol());
            usuario.setEmpleado(empleado);

            //Si la contraseña viene vacía, no la cambia.
            if(request.getPassword()!=null && !request.getPassword().isBlank()){
                usuario.setPassword(passwordEncoder.encode(request.getPassword()));//La cifra y la guarda
            }
            //Guarda los cambios
            return usuarioRepository.save(usuario);

            //Si el usuario no existe:
        }).orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "El usuario no existe."
        ));
    }

    @DeleteMapping("/{id}")
    public void eliminarUsuario(
            @PathVariable Long id,
            //Spring Security inyecta el usuario autenticado
            Authentication authentication){

        //Buscar el usuario que ha iniciado sesión
        Usuario usuarioActual=usuarioRepository.findByUsername(authentication.getName())//Primero obtiene el nombre del usuario autenticado y después busca ese usuario en la base de datos:
        //Si por alguna razón el usuario autenticado no existe en la base de datos, lanza un error
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "El usuario actual no existe."
                ));

        //Comprobar si intenta borrarse a sí mismo
        //Esto evita quedarse sin sesión válida
        if(usuarioActual.getId().equals(id)){
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "No puedes eliminar el usuario que tiene la sesión iniciada."
            );
        }
        //Si todo está correcto elimina el usuario con ese id de la base de datos.
        usuarioRepository.deleteById(id);
    }


    //Convierte un Usuario real de la base de datos en un UsuarioResponse
    private UsuarioResponse convertirAResponse(Usuario usuario){

        return new UsuarioResponse(
                usuario.getId(),
                usuario.getUsername(),
                usuario.getRol(),
                usuario.getEmpleado() != null ? usuario.getEmpleado().getId() : null,
                usuario.getEmpleado() != null ? usuario.getEmpleado().getNombre() : null
        );
    }
}