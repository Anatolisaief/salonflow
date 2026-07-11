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
        return response.json();
    })
    .then(citas=>{
        citasActuales=citas;
        paginaActual=1;
        mostrarCitasPaginadas();
    })
    .catch(error=>{
        console.error("Error al cargar citas:",error);
        mostrarAlerta("✗ Ha ocurrido un error inesperado.","danger");
    });
}

function mostrarCitas(citas){
    tablaCitas.innerHTML="";
    citas.sort((a,b)=>a.id-b.id);
    citas.forEach(cita=>{
        const fila=document.createElement("tr");
        const botonEliminar = window.usuarioActual?.rol === "ADMIN"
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
        tablaCitas.appendChild(fila);
    });
}

function mostrarCitasPaginadas(){
    const inicio=(paginaActual-1)*elementosPorPagina;
    const fin=inicio+elementosPorPagina;

    const citasPagina=citasActuales.slice(inicio,fin);

    mostrarCitas(citasPagina);
    mostrarPaginacion();
}

function mostrarPaginacion(){
    const contenedor=document.getElementById("paginacionCitas");
    contenedor.innerHTML="";

    const totalPaginas=Math.ceil(citasActuales.length/elementosPorPagina);

    const botonAnterior=document.createElement("button");
    botonAnterior.textContent="Anterior";
    botonAnterior.className="btn-paginacion";
    botonAnterior.disabled=paginaActual===1;
    botonAnterior.addEventListener("click",()=>{
        paginaActual--;
        mostrarCitasPaginadas();
    });
    contenedor.appendChild(botonAnterior);

    for(let i=1;i<=totalPaginas;i++){
        const boton=document.createElement("button");
        boton.textContent=i;
        boton.className=i===paginaActual
            ? "btn-paginacion activo"
            : "btn-paginacion";

        boton.addEventListener("click",()=>{
            paginaActual=i;
            mostrarCitasPaginadas();
        });

        contenedor.appendChild(boton);
    }

    const botonSiguiente=document.createElement("button");
    botonSiguiente.textContent="Siguiente";
    botonSiguiente.className="btn-paginacion";
    botonSiguiente.disabled=paginaActual===totalPaginas;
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

    const nuevaCita=obtenerDatosFormulario();

    fetch(API_CITAS,{
        method:"POST",
        headers:{
            "Content-Type":"application/json"
        },
        body:JSON.stringify(nuevaCita)
    })
    .then(response=>{
        if(!response.ok){
            throw new Error("No se pudo crear la cita. El empleado ya tiene una cita en esa fecha y hora.");
        }
        return response.json();
    })
    .then(()=>{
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

function prepararEdicionCita(id){
    fetch(`${API_CITAS}/${id}`)
    .then(response=>{
        if(!response.ok){
            throw new Error();
        }
        return response.json();
    })
    .then(cita=>{
        citaEditandoId=cita.id;
        inputFechaHora.value=cita.fechaHora;
        selectEstado.value=cita.estado;

        limpiarSelectores();

        if(cita.cliente){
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

function actualizarCita(){
    if(!validarCita()){
        return;
    }

    const citaActualizada=obtenerDatosFormulario();

    fetch(`${API_CITAS}/${citaEditandoId}`,{
        method:"PUT",
        headers:{
            "Content-Type":"application/json"
        },
        body:JSON.stringify(citaActualizada)
    })
    .then(response=>{
        if(!response.ok){
            throw new Error("No se pudo actualizar la cita. El empleado ya tiene otra cita en esa fecha y hora.");
        }
        return response.json();
    })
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
    fetch(`${API_CITAS}/${id}`,{
        method:"DELETE"
    })
    .then(response=>{
        if(!response.ok){
            throw new Error();
        }
    })
    .then(()=>{
        cargarCitas();
        mostrarAlerta("✓ Cita eliminada correctamente.","success");
    })
    .catch(error=>{
        console.error("Error al eliminar cita:",error);
        mostrarAlerta("✗ Ha ocurrido un error inesperado.","danger");
    });
}

function cancelarEdicion(){
    citaEditandoId=null;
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

function obtenerDatosFormulario(){
    return{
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

    fetch(API_CITAS)
    .then(response=>response.json())
    .then(citas=>{
        const citasFiltradas=citas.filter(cita=>{
            if(tipo==="id"){
                return String(cita.id)===valor;
            }

            if(tipo==="estado"){
                return cita.estado.toLowerCase().includes(valor);
            }

            if(tipo==="cliente"){
                return cita.cliente&&cita.cliente.nombre.toLowerCase().includes(valor);
            }

            if(tipo==="empleado"){
                return cita.empleado&&cita.empleado.nombre.toLowerCase().includes(valor);
            }

            return false;
        });

        citasActuales=citasFiltradas;
        paginaActual=1;
        mostrarCitasPaginadas();

        if(citasFiltradas.length===0){
            mostrarAlerta("⚠ No se encontraron citas.","warning");
        }
    })
    .catch(error=>{
        console.error("Error al buscar citas:",error);
        mostrarAlerta("✗ Ha ocurrido un error inesperado.","danger");
    });
}

function formatearFecha(fechaHora){
    if(!fechaHora){
        return "";
    }

    const fecha=new Date(fechaHora);

    return fecha.toLocaleString("es-ES",{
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