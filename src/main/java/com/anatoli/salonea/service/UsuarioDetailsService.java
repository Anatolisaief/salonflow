package com.anatoli.salonflow.service;

import com.anatoli.salonflow.model.Usuario;
import com.anatoli.salonflow.repository.UsuarioRepository;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import java.util.List;

//Cuando alguien intenta iniciar sesión, así es como se busca un usuario en la base de datos
@Service//Spring crea esta clase automáticamente y permite inyectarla en otras clases
//UserDetailsService es una interfaz de Spring Security
//llama automáticamente al metodo loadUserByUsername(...) cuando un usuario intenta iniciar sesión
public class UsuarioDetailsService implements UserDetailsService{

    //Se usa para buscar usuarios en la base de datos
    private final UsuarioRepository usuarioRepository;

    //Spring inyecta automáticamente el repositorio
    public UsuarioDetailsService(UsuarioRepository usuarioRepository){
        this.usuarioRepository=usuarioRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException{
        //Busca el usuario por su nombre. Si no existe, lanza una excepción.
        Usuario usuario=usuarioRepository.findByUsername(username)
                .orElseThrow(()->new UsernameNotFoundException("Usuario no encontrado"));

        //Devuelve el usuario con su nombre, contraseña cifrada y rol para que Spring Security lo autentique
        return new User(
                usuario.getUsername(),
                usuario.getPassword(),
                List.of(new SimpleGrantedAuthority("ROLE_"+usuario.getRol().name()))
        );
    }
}