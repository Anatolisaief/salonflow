//Guardan las URLs de los endpoints del backend
const API_CITAS="http://localhost:8080/citas";
const API_CLIENTES="http://localhost:8080/clientes";
const API_EMPLEADOS="http://localhost:8080/empleados";
const API_SERVICIOS="http://localhost:8080/servicios";

//Busca el formulario en el HTML
const formularioCita=document.getElementById("formularioCita");
//Hace referencia al <tbody> donde se mostrarán las citas
const tablaCitas=document.getElementById("tablaCitas");
// lo mismo con los imputs
const inputFechaHora=document.getElementById("fechaHora");
const selectEstado=document.getElementById("estado");
const selectCliente=document.getElementById("clienteId");
const selectEmpleado=document.getElementById("empleadoId");
const selectServicio=document.getElementById("servicioId");

const tipoBusqueda=document.getElementById("tipoBusqueda");
const textoBusqueda=document.getElementById("textoBusqueda");
const botonBuscarCita=document.getElementById("botonBuscarCita");
const botonMostrarTodas=document.getElementById("botonMostrarTodas");

const botonGuardarCita=document.getElementById("botonGuardarCita");
const botonCancelarEdicion=document.getElementById("botonCancelarEdicion");

//Sirve para saber si estás editando una cita, si es null - una cita nueva
let citaEditandoId=null;
//Aquí se guardará el objeto de la librería Choices.js
let selectorClientes=null;
let selectorEmpleados=null;
let selectorServicios=null;
//Guarda todas las citas cargadas
let citasActuales=[];
//Página actual.
let paginaActual=1;
//Número de citas que aparecen por página.
const elementosPorPagina=10;

//Este evento ocurre cuando el HTML ya está cargado
document.addEventListener("DOMContentLoaded",()=>{
    iniciarSelectores();
    cargarClientes();
    cargarEmpleados();
    cargarServicios();
    cargarCitas();
});

//Se ejecuta al pulsar: Crear cita o Guardar cambios
formularioCita.addEventListener("submit",event=>{
    event.preventDefault();//Evita que el navegador recargue la página
    //Si no estás editando crea cita
    if(citaEditandoId===null){
        crearCita();
        //Si sí estás editando: la actualiza
    }else{
        actualizarCita();
    }
});

botonCancelarEdicion.addEventListener("click",cancelarEdicion);
botonBuscarCita.addEventListener("click",buscarCitas);

botonMostrarTodas.addEventListener("click",()=>{
    textoBusqueda.value="";
    paginaActual=1;
    cargarCitas();
});

function iniciarSelectores(){
//Inicializa la librería Choices.js, gracias a ella los <select> son más cómodos
    selectorClientes=new Choices(selectCliente,{
        searchEnabled:true,
        shouldSort:false,
        itemSelectText:"",
        searchPlaceholderValue:"Buscar cliente..."
    });

    selectorEmpleados=new Choices(selectEmpleado,{
        searchEnabled:true,
        shouldSort:false,
        itemSelectText:"",
        searchPlaceholderValue:"Buscar empleado..."
    });

    selectorServicios=new Choices(selectServicio,{
        searchEnabled:true,
        shouldSort:false,
        itemSelectText:"",
        searchPlaceholderValue:"Buscar servicio..."
    });
}

function cargarClientes(){
    fetch(API_CLIENTES) //GET /clientes
    .then(response=>{ //Comprueba la respuesta
        if(!response.ok){
            throw new Error();
        }
        return response.json();//Convierte el JSON en objetos JavaScript
    })
    .then(clientes=>{
        const opciones=clientes.map(cliente=>({ // transforma el objeto:
        /*
        {
         id:1,
         nombre:"Ana",
         telefono:"123456"
        }

        en

        {
         value:"1",
         label:"Ana - 123456"
        }
        */
            value:String(cliente.id),
            label:`${cliente.nombre} - ${cliente.telefono}`
        }));
        //Llena el selector con esos datos.
        selectorClientes.setChoices(opciones,"value","label",true);
    })
    .catch(error=>{
        console.error("Error al cargar clientes:",error);
        mostrarAlerta("✗ Ha ocurrido un error inesperado.","danger");
    });
}

function cargarEmpleados(){
    fetch(API_EMPLEADOS)
    .then(response=>{
        if(!response.ok){
            throw new Error();
        }
        return response.json();
    })
    .then(empleados=>{
        const opciones=empleados.map(empleado=>({
            value:String(empleado.id),
            label:`${empleado.nombre} - ${empleado.cargo}`
        }));
        selectorEmpleados.setChoices(opciones,"value","label",true);
    })
    .catch(error=>{
        console.error("Error al cargar empleados:",error);
        mostrarAlerta("✗ Ha ocurrido un error inesperado.","danger");
    });
}

function cargarServicios(){
    fetch(API_SERVICIOS)
    .then(response=>{
        if(!response.ok){
            throw new Error();
        }
        return response.json();
    })
    .then(servicios=>{
        const opciones=servicios.map(servicio=>({
            value:String(servicio.id),
            label:`${servicio.nombre} - ${servicio.precio} €`
        }));
        selectorServicios.setChoices(opciones,"value","label",true);
    })
    .catch(error=>{
        console.error("Error al cargar servicios:",error);
        mostrarAlerta("✗ Ha ocurrido un error inesperado.","danger");
    });
}

function cargarCitas(){
    fetch(API_CITAS)//GET /citas
    .then(response=>{
        if(!response.ok){
            throw new Error();
        }
        return response.json();//Convierte el JSON en objetos JavaScript
    })
    .then(citas=>{
        citasActuales=citas; //guarda las citas en memoria
        paginaActual=1;
        mostrarCitasPaginadas();//Solo enseña la página correspondiente
    })
    .catch(error=>{
        console.error("Error al cargar citas:",error);
        mostrarAlerta("✗ Ha ocurrido un error inesperado.","danger");
    });
}

function mostrarCitas(citas){
    tablaCitas.innerHTML="";
    citas.sort((a,b)=>a.id-b.id);
    citas.forEach(cita=>{//Recorre las citas
        const fila=document.createElement("tr");//Para cada una crea una fila
        const botonEliminar = window.usuarioActual?.rol === "ADMIN"//comprueba si el usuario es administrador
        ? `
         <button class="btn btn-eliminar" onclick="abrirModalEliminar(${cita.id},eliminarCita)">Eliminar</button>
         `
         : "";
        fila.innerHTML=`
            <td>${cita.id}</td>
            <td>${formatearFecha(cita.fechaHora)}</td>
            <td>${crearBadgeEstado(cita.estado)}</td>
            <td>${cita.cliente?cita.cliente.nombre:""}</td>
            <td>${cita.empleado?cita.empleado.nombre:""}</td>
            <td>${cita.servicio?cita.servicio.nombre:""}</td>
            <td>
                <button class="btn btn-editar" onclick="prepararEdicionCita(${cita.id})">
                    Editar
                </button>
                ${botonEliminar}
            </td>
        `;
        tablaCitas.appendChild(fila);//Añade la fila a la tabla
    });
}

//muestra únicamente las citas de la página actual
function mostrarCitasPaginadas(){
    const inicio=(paginaActual-1)*elementosPorPagina;//Calcula desde qué posición del array debe empezar
    const fin=inicio+elementosPorPagina;//Calcula hasta qué posición debe coger elementos

    const citasPagina=citasActuales.slice(inicio,fin);//slice() crea un nuevo array con una parte de citasActuales

    mostrarCitas(citasPagina);//Muestra en la tabla solo las citas de esa página
    mostrarPaginacion();//Crea o actualiza los botones
}

//crea los botones de paginación
function mostrarPaginacion(){
    const contenedor=document.getElementById("paginacionCitas");
    contenedor.innerHTML="";//Esto es necesario porque cada vez que se cambia de página, se vuelve a crear la paginación

    const totalPaginas=Math.ceil(citasActuales.length/elementosPorPagina);//Calcula cuántas páginas hacen falta

    const botonAnterior=document.createElement("button");
    botonAnterior.textContent="Anterior";
    botonAnterior.className="btn-paginacion";
    botonAnterior.disabled=paginaActual===1;//Desactiva el botón cuando estás en la primera página
    botonAnterior.addEventListener("click",()=>{
        paginaActual--;//Resta uno a la página actual
        mostrarCitasPaginadas();
    });
    contenedor.appendChild(botonAnterior);

    for(let i=1;i<=totalPaginas;i++){//Crea un botón por cada página
        const boton=document.createElement("button");
        boton.textContent=i;
        boton.className=i===paginaActual
            ? "btn-paginacion activo" //La página actual recibe la clase activo
            : "btn-paginacion";

        boton.addEventListener("click",()=>{
            paginaActual=i; //cambia paginaActual
            mostrarCitasPaginadas(); //vuelve a mostrar las citas de esa página
        });

        contenedor.appendChild(boton);
    }

    const botonSiguiente=document.createElement("button");
    botonSiguiente.textContent="Siguiente";
    botonSiguiente.className="btn-paginacion";
    botonSiguiente.disabled=paginaActual===totalPaginas;//Desactiva el botón si estás en la última página
    botonSiguiente.addEventListener("click",()=>{
        paginaActual++;
        mostrarCitasPaginadas();
    });
    contenedor.appendChild(botonSiguiente);
}

function crearCita(){
    if(!validarCita()){
        return;
    }

    const nuevaCita=obtenerDatosFormulario();//Recoge los datos del formulario y los guarda en un objeto

    fetch(API_CITAS,{//POST /citas
        method:"POST",
        headers:{
            "Content-Type":"application/json"
        },//Indica al backend que los datos enviados están en formato JSON
        body:JSON.stringify(nuevaCita)//Convierte el objeto JavaScript en texto JSON
    })
    .then(response=>{//Se ejecuta cuando el backend responde
        if(!response.ok){//Comprueba si la respuesta fue incorrecta
            throw new Error("No se pudo crear la cita. El empleado ya tiene una cita en esa fecha y hora.");
        }
        return response.json();//Convierte la respuesta del backend de JSON a objeto JavaScript
    })
    .then(()=>{//Se ejecuta si la cita se ha creado correctamente
        formularioCita.reset();
        limpiarSelectores();
        cargarCitas();
        mostrarAlerta("✓ Cita creada correctamente.","success");
    })
    .catch(error=>{
        console.error("Error al crear cita:",error);
        mostrarAlerta(`✗ ${error.message}`,"danger");
    });
}

//prepara el formulario para editar una cita existente, Recibe el id de la cita
function prepararEdicionCita(id){
    fetch(`${API_CITAS}/${id}`)
    //Comprueba que la respuesta sea correcta y convierte la cita recibida en un objeto JavaScript
    .then(response=>{
        if(!response.ok){
            throw new Error();
        }
        return response.json();
    })
    //Aquí cita contiene los datos devueltos por el backend
    .then(cita=>{
    //Guarda el id de la cita que se está editando
    // Esto permite que el formulario sepa que ya no está creando una cita nueva
        citaEditandoId=cita.id;
        inputFechaHora.value=cita.fechaHora;
        selectEstado.value=cita.estado;

        limpiarSelectores();

        //Comprueba si la cita tiene cliente asociado
        if(cita.cliente){
        //Selecciona en Choices.js el cliente correspondiente.
            selectorClientes.setChoiceByValue(String(cita.cliente.id));
        }

        if(cita.empleado){
            selectorEmpleados.setChoiceByValue(String(cita.empleado.id));
        }

        if(cita.servicio){
            selectorServicios.setChoiceByValue(String(cita.servicio.id));
        }

        botonGuardarCita.textContent="Guardar cambios";
        botonGuardarCita.classList.remove("btn-primary");
        botonGuardarCita.classList.add("btn-success");
        botonCancelarEdicion.classList.remove("d-none");

        //Desplaza la página suavemente hasta arriba, donde está el formulario
        window.scrollTo({
            top:0,
            behavior:"smooth"
        });
    })
    .catch(error=>{
        console.error("Error al preparar edición de cita:",error);
        mostrarAlerta("✗ Ha ocurrido un error inesperado.","danger");
    });
}

//guarda los cambios de una cita existente
function actualizarCita(){
    if(!validarCita()){
        return;
    }

    const citaActualizada=obtenerDatosFormulario();//Recoge los nuevos datos del formulario

    fetch(`${API_CITAS}/${citaEditandoId}`,{
        method:"PUT",
        headers:{
            "Content-Type":"application/json"
        },
        body:JSON.stringify(citaActualizada)
    })
    .then(response=>{//Procesa la respuesta del backend
        if(!response.ok){
            throw new Error("No se pudo actualizar la cita. El empleado ya tiene otra cita en esa fecha y hora.");
        }
        return response.json();//Convierte la cita actualizada a un objeto JavaScript
    })

    //Se ejecuta si la actualización fue correcta
    .then(()=>{
        cancelarEdicion();
        cargarCitas();
        mostrarAlerta("✓ Cita actualizada correctamente.","success");
    })
    .catch(error=>{
        console.error("Error al actualizar cita:",error);
        mostrarAlerta(`✗ ${error.message}`,"danger");
    });
}

function eliminarCita(id){
    fetch(`${API_CITAS}/${id}`,{// Hace una petición delete al backend
        method:"DELETE"
    })
    .then(response=>{//Se ejecuta cuando responde el servidor
        if(!response.ok){
            throw new Error();
        }
    })
    .then(()=>{
    //Si la eliminación fue correcta:
        cargarCitas();
        mostrarAlerta("✓ Cita eliminada correctamente.","success");
    })
    .catch(error=>{
        console.error("Error al eliminar cita:",error);
        mostrarAlerta("✗ Ha ocurrido un error inesperado.","danger");
    });
}

//Devuelve el formulario a su estado inicial
function cancelarEdicion(){
    citaEditandoId=null;//ya no se está editando ninguna cita
    formularioCita.reset();
    limpiarSelectores();

    botonGuardarCita.textContent="Crear cita";
    botonGuardarCita.classList.remove("btn-success");
    botonGuardarCita.classList.add("btn-primary");
    botonCancelarEdicion.classList.add("d-none");
}

function limpiarSelectores(){
    selectorClientes.removeActiveItems();
    selectorEmpleados.removeActiveItems();
    selectorServicios.removeActiveItems();
}

//Recoge todos los datos introducidos por el usuario
function obtenerDatosFormulario(){
    return{//Crea un objeto con los datos del formulario
        fechaHora:inputFechaHora.value,
        estado:selectEstado.value,
        clienteId:Number(selectCliente.value),
        empleadoId:Number(selectEmpleado.value),
        servicioId:Number(selectServicio.value)
    };
}

function buscarCitas(){
    const tipo=tipoBusqueda.value;
    const valor=textoBusqueda.value.trim().toLowerCase();

    if(valor===""){
        cargarCitas();
        return;
    }

    fetch(API_CITAS)//Obtiene todas las citas del backend.
    .then(response=>response.json())
    .then(citas=>{
    //filter() crea un nuevo array solo con las citas que cumplen la condición
        const citasFiltradas=citas.filter(cita=>{
            if(tipo==="id"){//Si el usuario ha elegido buscar por id:
                return String(cita.id)===valor;//Convierte el id a texto y compara
            }

            if(tipo==="estado"){
                return cita.estado.toLowerCase().includes(valor);
            }

            if(tipo==="cliente"){
                return cita.cliente&&cita.cliente.nombre.toLowerCase().includes(valor);
            }//Primero comprueba que exista un cliente. Después busca si el nombre contiene el texto escrito.

            if(tipo==="empleado"){
                return cita.empleado&&cita.empleado.nombre.toLowerCase().includes(valor);
            }

            return false;
        });

        citasActuales=citasFiltradas;//Guarda las citas encontradas
        paginaActual=1;//La búsqueda siempre empieza en la primera página
        mostrarCitasPaginadas();//Muestra únicamente las citas encontradas

        //Si no se encontró ninguna:
        if(citasFiltradas.length===0){
            mostrarAlerta("⚠ No se encontraron citas.","warning");
        }
    })
    .catch(error=>{
        console.error("Error al buscar citas:",error);
        mostrarAlerta("✗ Ha ocurrido un error inesperado.","danger");
    });
}

//Convierte una fecha del backend en un formato más legible
function formatearFecha(fechaHora){
    if(!fechaHora){
        return "";
    }

    const fecha=new Date(fechaHora);

    return fecha.toLocaleString("es-ES",{ //Convierte la fecha al formato español.
        dateStyle:"short",
        timeStyle:"short"
    });
}

function validarCita(){
    const fechaHora=inputFechaHora.value;
    const estado=selectEstado.value;
    const clienteId=selectCliente.value;
    const empleadoId=selectEmpleado.value;
    const servicioId=selectServicio.value;

    if(fechaHora===""){
        mostrarAlerta("✗ Selecciona la fecha y hora de la cita.","danger");
        return false;
    }

    const fechaSeleccionada=new Date(fechaHora);
    const fechaActual=new Date();

    if(citaEditandoId===null && fechaSeleccionada<fechaActual){
        mostrarAlerta("✗ La cita no puede tener una fecha pasada.","danger");
        return false;
    }

    if(estado===""){
        mostrarAlerta("✗ Selecciona el estado de la cita.","danger");
        return false;
    }

    if(clienteId===""){
        mostrarAlerta("✗ Selecciona un cliente.","danger");
        return false;
    }

    if(empleadoId===""){
        mostrarAlerta("✗ Selecciona un empleado.","danger");
        return false;
    }

    if(servicioId===""){
        mostrarAlerta("✗ Selecciona un servicio.","danger");
        return false;
    }

    return true;
}