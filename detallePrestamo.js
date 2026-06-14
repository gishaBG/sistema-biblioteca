const params = new URLSearchParams(window.location.search);

// Datos del usuario
document.getElementById("matricula").textContent =
  params.get("matricula") || "";

document.getElementById("nombre").textContent =
  params.get("nombre") || "";

document.getElementById("facultad").textContent =
  params.get("facultad") || "";

document.getElementById("telefono").textContent =
  params.get("telefono") || "";

// Función para validar fechas
function parseFecha(fechaString) {
  const fecha = new Date(fechaString);
  return isNaN(fecha.getTime()) ? null : fecha;
}

// Fechas
const hoy = new Date();

const fechaPrestamoParam =
  parseFecha(params.get("fechaPrestamo")) || hoy;

const fechaEntregaParam =
  parseFecha(params.get("fechaEntrega")) ||
  new Date(hoy.getTime() + 3 * 24 * 60 * 60 * 1000);

document.getElementById("fechaPrestamo").textContent =
  fechaPrestamoParam.toLocaleDateString("es-MX");

document.getElementById("fechaEntrega").textContent =
  fechaEntregaParam.toLocaleDateString("es-MX");

// Libros
const libros =
  JSON.parse(decodeURIComponent(params.get("libros")));

const listaLibros =
  document.getElementById("listaLibros");

libros.forEach((libro) => {

  const li = document.createElement("li");

  li.innerHTML = `
    <strong>🔢 Código:</strong> ${libro.codigo}<br>
    <strong>📘 Título:</strong> ${libro.titulo || "Desconocido"}<br>
    <strong>✍️ Autor:</strong> ${libro.autor || "Desconocido"}
  `;

  listaLibros.appendChild(li);
});

// Cantidad de libros
const totalLibros =
  params.get("totalLibros") || libros.length;

document.getElementById("cantidadLibros").textContent =
  totalLibros;

// Imprimir
document
  .getElementById("btnImprimir")
  .addEventListener("click", () => {
    window.print();
  });