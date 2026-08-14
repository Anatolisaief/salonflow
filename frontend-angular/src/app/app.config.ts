// Importa la configuración principal de Angular
// y funciones relacionadas con la detección de cambios y errores globales.
import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  provideZonelessChangeDetection
} from '@angular/core';

// Importa HttpClient y la configuración de interceptores HTTP.
import {
  provideHttpClient,
  withInterceptors
} from '@angular/common/http';

// Configura el sistema de rutas de Angular.
import {provideRouter} from '@angular/router';
import {routes} from './app.routes';

// Interceptor que añade automáticamente las credenciales
// de sesión a las peticiones HTTP.
import {
  credentialsInterceptor
} from './interceptors/credentials-interceptor';

// Configuración global de la aplicación Angular
export const appConfig:ApplicationConfig={
  providers:[
    // Registra listeners globales para capturar errores del navegador.
    provideBrowserGlobalErrorListeners(),
  
     // Activa Angular sin Zone.js.
    // Angular actualiza la interfaz mediante su sistema moderno
    // de detección de cambios.
    provideZonelessChangeDetection(),

    // Registra todas las rutas definidas en app.routes.ts.
    provideRouter(routes),

    // Configura HttpClient para realizar peticiones al backend.
    provideHttpClient(
       // Registra los interceptores que se ejecutarán
      // automáticamente en todas las peticiones HTTP.
      withInterceptors([
        credentialsInterceptor
      ])
    )
  ]
};