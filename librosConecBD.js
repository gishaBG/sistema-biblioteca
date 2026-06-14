import { initializeApp } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-app.js";
import { getFirestore, collection, getDocs } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-firestore.js";

// Configuración de Firebase
const firebaseConfig = {
  apiKey: "AIzaSyCGputhmXYNgTJBl8umIA7ifhwIBx2OrIo",
  authDomain: "biblioteca-eco.firebaseapp.com",
  projectId: "biblioteca-eco",
  storageBucket: "biblioteca-eco.firebasestorage.app",
  messagingSenderId: "64634932513",
  appId: "1:64634932513:web:8be3c1c11f5bae50738260"
};

// Inicializa Firebase y Firestore
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Función para buscar libros por título o autor
async function buscarLibros(termino, mostrarMensaje = true) {
  try {
    const librosRef = collection(db, "Libros");
    const resultados = [];
    const snapshot = await getDocs(librosRef);
    const term = termino.toLowerCase();

    snapshot.forEach((doc) => {
      const data = doc.data();
      const titulo = data.titulo?.toLowerCase() || "";
      const autor = data.autor?.toLowerCase() || "";

      if (titulo.includes(term) || autor.includes(term)) {
        resultados.push({ id: doc.id, ...data });
      }
    });

    mostrarResultados(resultados, termino, mostrarMensaje); // pasa mostrarMensaje
  } catch (error) {
    console.error("Error al buscar libros:", error);
    mostrarMensajeError(" Hubo un problema al conectar con la base de datos.");
  }
}
function mostrarMensajeError(msg) {
  const resultsDiv = document.getElementById("results");
  resultsDiv.innerHTML = `<div class="mensaje error">${msg}</div>`;
}


// Mostrar resultados con mensajes creativos
function mostrarResultados(libros, terminoBuscado, mostrarMensaje = true) {
  const resultsDiv = document.getElementById("results");
  resultsDiv.innerHTML = "";

  const mensajeExistente = document.getElementById("mensaje-temporal");
  if (mensajeExistente) {
    mensajeExistente.remove();
  }

  const mensajeDiv = document.createElement("div");
  mensajeDiv.id = "mensaje-temporal";

  if (libros.length === 0) {
    const esAutor = terminoBuscado.includes(" ") || terminoBuscado.split(" ").length > 1;
    const mensajeError = esAutor
      ? " No encontramos al autor. ¿Estás seguro que escribiste bien?"
      : "📚 El libro que buscas no está en nuestra biblioteca... aún ";

    mensajeDiv.innerHTML = `<div class="mensaje error">${mensajeError}</div>`;
    document.body.insertBefore(mensajeDiv, document.body.firstChild);
    setTimeout(() => mensajeDiv.remove(), 3500);
    return;
  }

  // Mensaje exitoso
  if (mostrarMensaje) {
    mensajeDiv.innerHTML = `<div class="mensaje success"> ¡Búsqueda exitosa! Aquí están tus resultados:</div>`;
    document.body.insertBefore(mensajeDiv, document.body.firstChild);
    setTimeout(() => mensajeDiv.remove(), 3500);
  }

// Mostrar libros
libros.forEach((libro) => {
  let imagen = "imagenes/default.jpg"; // imagen por defecto

  // Normaliza título y autor a minúsculas para comparación
  const tituloNormalizado = libro.titulo?.toLowerCase() || "";
  const autorNormalizado = libro.autor?.toLowerCase() || "";

  // Asignar imagen personalizada por título o autor
  if (
    tituloNormalizado.includes("el economista camuflado ataca de nuevo")
  ) {
    imagen = "imagenes/econoAtaca_nuevo.jpg";
  } else if (
    tituloNormalizado.includes("el economista camuflado") && 
    !tituloNormalizado.includes("ataca de nuevo")
  ) {
    imagen = "imagenes/economista-camuflado.jpg";
  } else if (
    tituloNormalizado.includes("capital e ideología") 
  ) {
    imagen = "imagenes/capital_ideologia.jpg";
  } else if (
    tituloNormalizado.includes("el capital en el siglo xxi") &&
    !tituloNormalizado.includes("e ideología")
  ) {
    imagen = "imagenes/capital_sigloXXI.jpg";
  } else if (
    tituloNormalizado.includes("la economía de la desigualdad")
  ) {
    imagen = "imagenes/ecoDesigualdad.jpg";
  } else if (
    tituloNormalizado.includes("microeconomía") &&
    autorNormalizado.includes("pindyck") &&
    autorNormalizado.includes("rubinfeld")
  ) {
    imagen = "imagenes/microeconomia.png";
  }
  else if (
    tituloNormalizado.includes("capitalismo y libertad") ||
    autorNormalizado.includes("milton friedman")
  ) {
    imagen = "imagenes/capitalismo_libertad.jpg";
  } else if (
    tituloNormalizado.includes("macroeconomía") &&
    autorNormalizado.includes("mankiw")
  ) {
    imagen = "imagenes/macroeconomia.jpg";
  } else if (
    tituloNormalizado.includes("matemáticas universitarias para estudiantes de ciencias económicas") ||
    autorNormalizado.includes("grafe arias julio")
  ) {
    imagen = "imagenes/mateUniversitarias.jpg";
  } else if (
    tituloNormalizado.includes("economía una introducción contemporánea") ||
    autorNormalizado.includes("mceachern william a.")
  ) {
    imagen = "imagenes/EcoIntro.jpg";
  } else if (
    tituloNormalizado.includes("el regreso de la economía de la depresión y la crisis de 2008") 
  ) {
    imagen = "imagenes/regresoEcoDepre.jpg";
  }   else if (
    tituloNormalizado.includes("teoría microeconomía") &&
    autorNormalizado.includes("ferguson") &&
    autorNormalizado.includes("gould")
  ) {
    imagen = "imagenes/teoría_microeconomía.jpeg";
  }  else if (
    tituloNormalizado.includes("finanzas cuantitativas básicas") &&
    autorNormalizado.includes("francisco javier") &&
    autorNormalizado.includes("gregorio serna")
  ) {
    imagen = "imagenes/finanzas.jpg";
  } else if (
    tituloNormalizado.includes("teoría microeconomía principios básicos") &&
    autorNormalizado.includes("nicholson")
  ) {
    imagen = "imagenes/teoria_microPA.jpg";
  } else if (
    tituloNormalizado.includes("fundamentos de microeconomía") &&
    autorNormalizado.includes("fernández castro")
  ) {
    imagen = "imagenes/fundamentos_micro.jpeg";
  } else if (
    tituloNormalizado.includes("manual del asesor financiero") &&
    autorNormalizado.includes("myriam garcia")
  ) {
    imagen = "imagenes/manulAsesor.jpg";
  }else if (
    tituloNormalizado.includes("lecciones básicas de economía") &&
    autorNormalizado.includes("juan carlos")
  ) {
    imagen = "imagenes/leccionesEco.png";
  }else if (
    tituloNormalizado.includes("planeación financiera estratégica") &&
    autorNormalizado.includes("dr. luis haime levy")
  ) {
    imagen = "imagenes/planeacion.jpg";
  } else if (
    tituloNormalizado.includes("la economía del bien común") &&
    autorNormalizado.includes("jean tirole")
  ) {
    imagen = "imagenes/ecoBienComun.png";
  } else if (
    tituloNormalizado.includes("fundamentos de economía") &&
    autorNormalizado.includes("paul krugman")
  ) {
    imagen = "imagenes/fundamentosEco.jpg";
  }

  const libroHTML = `
    <div class="libro">
      <img src="${imagen}" alt="Portada de ${libro.titulo}" class="portada" data-id="${libro.id}">

      <div class="info-libro">
        <h3>📘 ${libro.titulo}</h3>
        <p><strong>✍️ Autor:</strong> ${libro.autor}</p>
        <p><strong>📦 Ejemplares disponibles:</strong> ${libro.cantidad_libro ?? 'N/A'}</p>
      </div>
    </div>
  `;
  resultsDiv.innerHTML += libroHTML;
});

  // Añadir evento solo a las imágenes de portada
document.querySelectorAll(".portada").forEach((img) => {
  img.addEventListener("click", (event) => {
    event.stopPropagation(); // para evitar que se dispare el clic del contenedor
    const idLibro = img.getAttribute("data-id");

    // Mostrar el código en el modal
const modal = document.getElementById("modalCodigo");
const codigoTexto = document.getElementById("codigoLibroTexto");
codigoTexto.textContent = idLibro;
modal.classList.remove("hidden");

  });
});

}

// Eventos
document.addEventListener("DOMContentLoaded", () => {
  const botonBuscar = document.getElementById("searchBtn");
  const inputBusqueda = document.getElementById("search");

  // Buscar automáticamente todos los libros al cargar
  //buscarLibros("", false);
  
// Cargar todos los libros automáticamente al cargar la página
  cargarLibrosIniciales();

  if (botonBuscar && inputBusqueda) {
    const ejecutarBusqueda = () => {
      const termino = inputBusqueda.value.trim();
      if (termino) {
        buscarLibros(termino);
      }
    };

    botonBuscar.addEventListener("click", ejecutarBusqueda);
    inputBusqueda.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        ejecutarBusqueda();
      }
    });
  }
});

// Cerrar el modal
document.getElementById("cerrarModal").addEventListener("click", () => {
  document.getElementById("modalCodigo").classList.add("hidden");
});

// cerrar si se hace clic fuera del contenido del modal
window.addEventListener("click", (event) => {
  const modal = document.getElementById("modalCodigo");
  if (event.target === modal) {
    modal.classList.add("hidden");
  }
});

// Cargar libros una sola vez
let librosCache = [];

async function cargarLibrosIniciales() {
  if (librosCache.length > 0) {
    mostrarResultados(librosCache, "", false);
    return;
  }

  try {
    const librosRef = collection(db, "Libros");
    const snapshot = await getDocs(librosRef);
    const resultados = [];

    snapshot.forEach((doc) => {
      resultados.push({ id: doc.id, ...doc.data() });
    });

    librosCache = resultados; // cachear
    mostrarResultados(librosCache, "", false);
  } catch (error) {
    console.error("Error al cargar libros:", error);
    mostrarMensajeError(" Hubo un problema al conectar con la base de datos.");
  }
}
