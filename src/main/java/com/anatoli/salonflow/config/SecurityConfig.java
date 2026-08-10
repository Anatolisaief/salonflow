package com.anatoli.salonflow.config;

import com.anatoli.salonflow.service.UsuarioDetailsService;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.context.annotation.Bean;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.http.HttpStatus;

import java.util.List;

import org.springframework.http.HttpMethod;

// configura la seguridad de Spring Security: login, permisos, contraseña, páginas protegidas y logout.
@Configuration //configuración de Spring. Spring la lee al iniciar la aplicación
@EnableMethodSecurity //Activa permisos en métodos
public class SecurityConfig{

    //Guarda el servicio que carga usuarios desde la base de datos
    private final UsuarioDetailsService usuarioDetailsService;

    //Constructor
    public SecurityConfig(UsuarioDetailsService usuarioDetailsService){
        this.usuarioDetailsService=usuarioDetailsService;
    }

    //Crea un objeto para cifrar contraseñas
    @Bean
    public PasswordEncoder passwordEncoder(){
        return new BCryptPasswordEncoder();
    }

    //Crea el proveedor que se encarga de comprobar el login
    @Bean
    public AuthenticationProvider authenticationProvider(){
        //Proveedor basado en usuarios guardados en base de datos
        DaoAuthenticationProvider provider=new DaoAuthenticationProvider();
        //Le dice dónde buscar el usuario
        provider.setUserDetailsService(usuarioDetailsService);
        //Compara la contraseña escrita en el login con la contraseña cifrada de la base de datos
        provider.setPasswordEncoder(passwordEncoder());
        //Devuelve el proveedor configurado
        return provider;
    }


    //Crea el gestor de autenticación
    //Se usa cuando quieres hacer login manualmente desde código, por ejemplo en un AuthController
    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception{
        return config.getAuthenticationManager();
    }

    //Este código permite que Angular local se comunique con Spring Boot. setAllowCredentials(true)
    // es necesario porque vamos a trabajar con una cookie de sesión.
    // Spring Security puede integrar esta configuración mediante un CorsConfigurationSource.
    @Bean
    public CorsConfigurationSource corsConfigurationSource(){
        CorsConfiguration configuration=new CorsConfiguration();

        configuration.setAllowedOrigins(List.of("http://localhost:4200"));
        configuration.setAllowedMethods(List.of(
                "GET",
                "POST",
                "PUT",
                "DELETE",
                "OPTIONS"
        ));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source=
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**",configuration);

        return source;
    }

    //la configuración principal de seguridad web.
    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception{
        http
                .cors(cors->{})
                .csrf(csrf->csrf.disable())//Desactiva CSRF
                .authorizeHttpRequests(auth->auth //configura qué rutas son públicas y cuáles necesitan login
                        .requestMatchers(
                                "/login",
                                "/login.html",
                                "/css/**",
                                "/js/**",
                                "/img/**",
                                "/acceso-denegado.html"
                        ).permitAll()

                        .requestMatchers(
                                "/index.html",
                                "/clientes.html",
                                "/cliente-detalle.html",
                                "/citas.html",
                                "/servicios.html",
                                "/empleados.html",
                                "/productos.html",
                                "/promociones.html",
                                "/usuarios.html",
                                "/perfil.html",
                                "/auth/me"
                        ).hasAnyRole("ADMIN","EMPLEADO")

                        .anyRequest().authenticated()
                )
                //Si el usuario ha iniciado sesión, pero no tiene permisos, se le manda a:
                .exceptionHandling(exception->exception
                        .accessDeniedPage("/acceso-denegado.html")
                )

                //Activa login con formulario
                .formLogin(form->form
                        .loginProcessingUrl("/login")

                        .successHandler((request,response,authentication)->{
                            response.setStatus(HttpStatus.OK.value());
                        })

                        .failureHandler((request,response,exception)->{
                            response.setStatus(HttpStatus.UNAUTHORIZED.value());
                        })

                        .permitAll()
                )
                .logout(logout->logout
                        .logoutUrl("/logout")
                        .logoutSuccessHandler((request,response,authentication)->{
                            response.setStatus(HttpStatus.OK.value());
                        })
                        .permitAll()
                );

        //Construye y devuelve toda la configuración de seguridad
        return http.build();
    }
}