//contiene funciones comunes que se reutilizan en varias páginas
let idEliminar=null;
let funcionEliminar=null; //función que se ejecutará al confirmar
let modalEliminar=null; //referencia al modal de Bootstrap

//Abre el modal de confirmación antes de eliminar un elemento
//el mismo modal sirve para eliminar citas, clientes, empleados, etc
function abrirModalEliminar(id,funcion){
    idEliminar=id;
    funcionEliminar=funcion;

    const modalElemento=document.getElementById("modalEliminar");
    const botonConfirmar=document.getElementById("btnConfirmarEliminar");

    botonConfirmar.onclick=function(){
        if(funcionEliminar&&idEliminar!==null){
            funcionEliminar(idEliminar);
        }

        bootstrap.Modal.getOrCreateInstance(modalElemento).hide();
//Cierra el modal. getOrCreateInstance() significa: si el modal ya existe, lo usa; si no existe, lo crea.

//Limpia las variables para la siguiente eliminación
        idEliminar=null;
        funcionEliminar=null;
    };
    //Obtiene el modal y lo muestra.
    modalEliminar=bootstrap.Modal.getOrCreateInstance(modalElemento);
    modalEliminar.show();
}


//Sirve para mostrar solo las horas y minutos.
function formatearHora(hora) {
    if (!hora) {
        return "";
    }
    return hora.slice(0, 5);
}

//Muestra un mensaje de Bootstrap
function mostrarAlerta(mensaje,tipo="success"){
    //Busca si ya existe una alerta
    const alertaAnterior=document.getElementById("alerta");
    //La elimina. Así nunca aparecen varias alertas encima.
    if(alertaAnterior){
        alertaAnterior.remove();
    }
    //Crea un nuevo <div>
    const alerta=document.createElement("div");
    alerta.id="alerta";
    //Le añade las clases de Bootstrap
    alerta.className=`alert alert-${tipo} alert-dismissible fade show`;
    alerta.innerHTML=`
        ${mensaje}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    //Busca el contenedor de alertas.
    const contenedor=document.getElementById("contenedorAlertas");
    //Si existe, inserta la alerta al principio
    if(contenedor){
        contenedor.prepend(alerta);
    //Si no existe el contenedor, la añade al principio del <main>
    }else{
        document.querySelector("main").prepend(alerta);
    }
    //Hace que la página suba suavemente hasta arriba para que el usuario vea el mensaje
    window.scrollTo({
        top:0,
        behavior:"smooth"
    });
    setTimeout(()=>{
        alerta.remove();
    },5000);
}

//Genera una etiqueta HTML según el estado de una cita
function crearBadgeEstado(estado){
    if(estado==="PENDIENTE"){
        return '<span class="badge-salon badge-pendiente">PENDIENTE</span>';
    }
    if(estado==="CONFIRMADA"){
        return '<span class="badge-salon badge-confirmada">CONFIRMADA</span>';
    }
    if(estado==="CANCELADA"){
        return '<span class="badge-salon badge-cancelada">CANCELADA</span>';
    }
    if(estado==="REALIZADA"){
        return '<span class="badge-salon badge-realizada">REALIZADA</span>';
    }
    return `<span class="badge-salon badge-pendiente">${estado}</span>`;
}

//Genera una etiqueta de color según el stock
function crearBadgeStock(stock){
    if(stock<=2){
        return `<span class="badge-salon badge-stock-rojo">${stock}</span>`;
    }
    if(stock<=5){
        return `<span class="badge-salon badge-stock-naranja">${stock}</span>`;
    }
    return `<span class="badge-salon badge-stock-verde">${stock}</span>`;
}