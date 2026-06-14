import { initializeApp } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-app.js";
import { getFirestore, collection, addDoc, doc, getDoc, updateDoc, setDoc } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCGputhmXYNgTJBl8umIA7ifhwIBx2OrIo",
  authDomain: "biblioteca-eco.firebaseapp.com",
  projectId: "biblioteca-eco",
  storageBucket: "biblioteca-eco.firebasestorage.app",
  messagingSenderId: "64634932513",
  appId: "1:64634932513:web:8be3c1c11f5bae50738260"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Obtener parámetros de la URL
const params = new URLSearchParams(window.location.search);
document.getElementById("matricula").value = params.get("matricula") || "";
document.getElementById("nombre").value = params.get("nombre") || "";
document.getElementById("facultad").value = params.get("facultad") || "";
document.getElementById("telefono").value = params.get("telefono") || "";

// Mostrar/ocultar botón agregar según cantidad de libros
function actualizarBotonAgregar() {
  const cantidadLibros = document.querySelectorAll(".libro").length;
  document.getElementById("agregarLibro").style.display = cantidadLibros >= 2 ? "none" : "inline-block";
}

// Crear primer libro
function crearPrimerLibro() {
  const libro = document.createElement("div");
  libro.classList.add("form-group", "libro");
  libro.innerHTML = `
    <label for="codigoLibro">Código del Libro</label>
    <div class="input-group">
      <input type="text" class="form-control codigoLibro" placeholder="Ingrese el código del libro" required>
      <div class="input-group-append">
        <button type="button" class="btn btn-info buscarLibro">Buscar</button>
      </div>
    </div>
    <small class="infoLibro text-muted"></small>
  `;
  return libro;
}

// Crear libro con botón eliminar
function crearLibroConEliminar() {
  const libro = document.createElement("div");
  libro.classList.add("form-group", "libro");
  libro.innerHTML = `
    <label for="codigoLibro">Código del Libro</label>
    <div class="input-group">
      <input type="text" class="form-control codigoLibro" placeholder="Ingrese el código del libro" required>
      <div class="input-group-append">
        <button type="button" class="btn btn-info buscarLibro">Buscar</button>
        <button type="button" class="btn btn-danger eliminarLibro ml-2">❌</button>
      </div>
    </div>
    <small class="infoLibro text-muted"></small>
  `;
  libro.querySelector(".eliminarLibro").addEventListener("click", () => {
    libro.remove();
    actualizarBotonAgregar();
  });
  return libro;
}

// Agregar libro
document.getElementById("agregarLibro").addEventListener("click", () => {
  const librosContainer = document.getElementById("librosContainer");
  if (document.querySelectorAll(".libro").length >= 2) return;
  librosContainer.appendChild(crearLibroConEliminar());
  actualizarBotonAgregar();
});

// Registrar préstamo
document.getElementById("formPrestamo").addEventListener("submit", async (e) => {
  e.preventDefault();

  const codigosInputs = document.querySelectorAll(".codigoLibro");
  if (codigosInputs.length > 2) {
    document.getElementById("mensajePrestamo").innerHTML = `<p class="prestamo-mensaje error">❌ Solo puedes registrar hasta 2 libros por préstamo.</p>`;
    return;
  }

  const libros = [];
  const codigosSinStock = [];

  for (let input of codigosInputs) {
    const codigo = input.value.trim();
    const docRef = doc(db, "Libros", codigo);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      codigosSinStock.push(`❌ Libro no encontrado: ${codigo}`);
      continue;
    }

    const libroData = docSnap.data();

    if (libroData.cantidad_libro <= 0) {
      codigosSinStock.push(`❌ Sin stock: ${codigo}`);
      continue;
    }

    libros.push({
      codigo,
      titulo: libroData.titulo || "Título desconocido",
      autor: libroData.autor || "Autor desconocido"
    });
  }

  if (codigosSinStock.length > 0) {
    document.getElementById("mensajePrestamo").innerHTML = codigosSinStock.map(msg => `<p class="prestamo-mensaje error">${msg}</p>`).join("");
    return;
  }

  // Registrar préstamo
  const fechaPrestamo = new Date();
  const fechaEntrega = new Date(fechaPrestamo);
  fechaEntrega.setDate(fechaEntrega.getDate() + 3);

  const prestamo = {
    matricula: document.getElementById("matricula").value,
    nombre: document.getElementById("nombre").value,
    facultad: document.getElementById("facultad").value,
    telefono: document.getElementById("telefono").value,
    libros,
    totalLibros: libros.length,
    fechaPrestamo,
    fechaEntrega
  };

  try {
    // Restar cantidad disponible
    for (let libro of libros) {
      const libroRef = doc(db, "Libros", libro.codigo);
      const libroSnap = await getDoc(libroRef);
      const actual = libroSnap.data().cantidad_libro;
      await updateDoc(libroRef, { cantidad_libro: actual - 1 });
    }

    await setDoc(doc(db, "prestamos", prestamo.matricula), prestamo);
    //Usuario con campo tienePrestamos: true
    await setDoc(doc(db, "registros", prestamo.matricula), {
      tienePrestamos: true
    }, { merge: true });    

    // Redirigir con detalles
    const librosStr = encodeURIComponent(JSON.stringify(libros));
    const fechaPrestamoStr = fechaPrestamo.toISOString();
    const fechaEntregaStr = fechaEntrega.toISOString();

    window.location.href = `detallePrestamo.html?matricula=${encodeURIComponent(prestamo.matricula)}&nombre=${encodeURIComponent(prestamo.nombre)}
    &facultad=${encodeURIComponent(prestamo.facultad)}&telefono=${encodeURIComponent(prestamo.telefono)}&libros=${librosStr}&fechaPrestamo=${fechaPrestamoStr}
    &fechaEntrega=${fechaEntregaStr}&totalLibros=${prestamo.totalLibros}`;

  } catch (error) {
    console.error("Error al guardar el préstamo:", error);
    document.getElementById("mensajePrestamo").innerHTML = `<p class="prestamo-mensaje error">❌ Error al guardar el préstamo.</p>`;
  }
});

// Inicializar
window.addEventListener("DOMContentLoaded", () => {
  const librosContainer = document.getElementById("librosContainer");
  librosContainer.innerHTML = "";
  librosContainer.appendChild(crearPrimerLibro());
  actualizarBotonAgregar();
});