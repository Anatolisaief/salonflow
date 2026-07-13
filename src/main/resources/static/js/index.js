//controla el panel principal de SalonFlow
const API_CITAS="http://localhost:8080/citas";
const tablaProximasCitas=document.getElementById("tablaProximasCitas");
const API_PRODUCTOS="http://localhost:8080/productos";
const tablaStockBajo=document.getElementById("tablaStockBajo");
const API_PROMOCIONES="http://localhost:8080/promociones";
const tablaPromocionesActivas=document.getElementById("tablaPromocionesActivas");

document.addEventListener("DOMContentLoaded", function () {
    cargarTotal("http://localhost:8080/clientes", "totalClientes");
    cargarTotal("http://localhost:8080/empleados", "totalEmpleados");
    cargarTotal("http://localhost:8080/servicios", "totalServicios");
    cargarTotal("http://localhost:8080/citas", "totalCitas");
    cargarTotal("http://localhost:8080/productos", "totalProductos");
    cargarTotal("http://localhost:8080/promociones", "totalPromociones");
    cargarProximasCitas();
    cargarProductosStockBajo();
    cargarPromocionesActivas();
});

function cargarTotal(url, elementoId) {
    fetch(url) //Hace una petición GET al backend
        .then(response => response.json()) //Convierte la respuesta JSON en un array de JavaScript
        .then(datos => {
            document.getElementById(elementoId).textContent = datos.length;
        })//Cuenta cuántos elementos contiene el array y coloca ese número en el HTML
        .catch(error => {
            console.error("Error cargando datos:", error);
        });
}

function cargarProximasCitas(){
    fetch(API_CITAS)//Obtiene todas las citas
    .then(response=>response.json())
    .then(citas=>{
        console.log(citas);
        const ahora=new Date();//Crea un objeto con la fecha y hora actuales.
        const proximas=citas //Empieza una cadena para filtrar y ordenar las citas
            .filter(cita=>new Date(cita.fechaHora)>=ahora) //Se queda solo con citas cuya fecha sea actual o futura
            .sort((a,b)=>new Date(a.fechaHora)-new Date(b.fechaHora)) //Ordena las citas de la más cercana a la más lejana.
            .slice(0,5); //Se queda únicamente con las primeras 5 citas.
        mostrarProximasCitas(proximas); //Envía esas cinco citas a la función que las pinta en la tabla
    })
    .catch(error=>{
        console.error("Error al cargar próximas citas:",error);
    });
}

function mostrarProximasCitas(citas){
    tablaProximasCitas.innerHTML="";
    citas.forEach(cita=>{ //Recorre cada cita
        const fila=document.createElement("tr");
        fila.innerHTML=`
            <td>${formatearFecha(cita.fechaHora)}</td>
            <td>${cita.cliente?cita.cliente.nombre:""}</td>
            <td>${cita.empleado?cita.empleado.nombre:""}</td>
            <td>${cita.servicio?cita.servicio.nombre:""}</td>
            <td>${crearBadgeEstado(cita.estado)}</td>
        `;
        tablaProximasCitas.appendChild(fila);
    });
}

function formatearFecha(fechaHora){
    if(!fechaHora){
        return "";
    }
    const fecha=new Date(fechaHora);//Convierte el texto recibido en una fecha de JavaScript.
    return fecha.toLocaleString("es-ES",{
        dateStyle:"short",
        timeStyle:"short"
    });
}

function cargarProductosStockBajo(){

    fetch(API_PRODUCTOS)//Obtiene todos los productos
    .then(response=>response.json())
    .then(productos=>{

        const stockBajo=productos
            .filter(producto=>producto.stock<=5)//Se queda solo con productos cuyo stock sea 5 o menos
            .sort((a,b)=>a.stock-b.stock);//Los ordena de menor a mayor stock.

        mostrarProductosStockBajo(stockBajo);

    })
    .catch(error=>{
        console.error("Error al cargar productos:",error);
    });

}

function mostrarProductosStockBajo(productos){

    tablaStockBajo.innerHTML="";
    productos.forEach(producto=>{
        const fila=document.createElement("tr");
        fila.innerHTML=`
            <td>${producto.nombre}</td>
            <td>${producto.marca}</td>
            <td>${crearBadgeStock(producto.stock)}</td>
        `;
        tablaStockBajo.appendChild(fila);

    });

}

function cargarPromocionesActivas(){

    fetch(API_PROMOCIONES)
    .then(response=>response.json())
    .then(promociones=>{
        const hoy=new Date();
        const activas=promociones.filter(promocion=>{
            //Convierte las fechas de inicio y fin en objetos Date.
            const inicio=new Date(promocion.fechaInicio);
            const fin=new Date(promocion.fechaFin);
            return inicio<=hoy&&fin>=hoy;

        });
        mostrarPromocionesActivas(activas);
    })
    .catch(error=>{
        console.error("Error al cargar promociones:",error);
    });

}

function mostrarPromocionesActivas(promociones){

    tablaPromocionesActivas.innerHTML="";
    promociones.forEach(promocion=>{

        const fila=document.createElement("tr");
        fila.innerHTML=`
            <td>${promocion.nombre}</td>
            <td>${promocion.descuento}%</td>
            <td>${promocion.fechaFin}</td>
        `;
        tablaPromocionesActivas.appendChild(fila);

    });

}