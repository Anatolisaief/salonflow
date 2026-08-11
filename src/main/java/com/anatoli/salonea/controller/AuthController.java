package com.anatoli.salonflow.controller;

import com.anatoli.salonflow.model.Usuario;
import com.anatoli.salonflow.repository.UsuarioRepository;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

// devuelve información del usuario que ha iniciado sesión para que el frontend la pueda mostrar

@RestController
@RequestMapping("/auth")
public class AuthController{

    //Se usa para consultar usuarios en la base de datos
    private final UsuarioRepository usuarioRepository;

    public AuthController(UsuarioRepository usuarioRepository){
        this.usuarioRepository=usuarioRepository;
    }

    //El frontend llama a esta ruta para saber quién ha iniciado sesión
    @GetMapping("/me")
    //Devuelve un Map<String, String>, que Spring convierte en JSON
    //Authentication contiene el usuario autenticado
    public Map<String,String> obtenerUsuarioActual(Authentication authentication){

        //Primero obtiene el nombre del usuario autenticado
        //Después busca ese usuario en la base de datos
        Usuario usuario=usuarioRepository.findByUsername(authentication.getName())
                .orElseThrow();

        //Obtiene los permisos del usuario
        String rol=authentication.getAuthorities()
                .iterator() //Para acceder al primer elemento se crea un iterador
                .next() //Obtiene el primer permiso
                .getAuthority() //Obtiene el texto del permiso
                .replace("ROLE_",""); //Elimina "ROLE_"

        //Comprueba si el usuario está asociado a un empleado
        String nombreMostrado=usuario.getEmpleado()!=null
                ? usuario.getEmpleado().getNombre()
                : usuario.getUsername();

        //Crea un mapa que Spring convierte automáticamente en JSON
        return Map.of(
                "username",usuario.getUsername(),
                "rol",rol,
                "nombreMostrado",nombreMostrado,
                "empleadoNombre",usuario.getEmpleado()!=null ? usuario.getEmpleado().getNombre() : ""
        );
    }
}