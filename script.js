// Importación de las funciones necesarias BASE-DATOS DE USUARIOS
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-app.js";
import { getFirestore, collection, doc, setDoc, getDoc, getDocs, query, where } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-firestore.js";

// Configuración de Firebase
const firebaseConfig = {
  apiKey: "AIzaSyCGputhmXYNgTJBl8umIA7ifhwIBx2OrIo",
  authDomain: "biblioteca-eco.firebaseapp.com",
  projectId: "biblioteca-eco",
  storageBucket: "biblioteca-eco.firebasestorage.app",
  messagingSenderId: "64634932513",
  appId: "1:64634932513:web:8be3c1c11f5bae50738260"
};

// Inicializa Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Registro
const registroForm = document.getElementById("registroForm");
if (registroForm) {
  registroForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const matricula = document.getElementById("matricula").value.trim();
    const nombre = document.getElementById("nombre").value.trim();
    const facultad = document.getElementById("facultad").value;
    const telefono = document.getElementById("telefono").value.trim();

    if (!matricula) {
      alert("La matrícula no puede estar vacía.");
      return;
    }

    try {
      // Usar la matrícula como ID del documento
      const docRef = doc(collection(db, "registros"), matricula);
      await setDoc(docRef, {
        matricula,
        nombre,
        facultad,
        telefono,
        fecha: new Date()
      });

      alert("Registro exitoso ");
      registroForm.reset();
    } catch (error) {
      console.error("Error al registrar:", error);
      alert("Hubo un error al guardar los datos.");
    }
  });
}

// Buscar usuario por matrícula
const btnBuscar = document.getElementById("btnBuscar");
const resultadoDiv = document.getElementById("resultadoBusqueda");

if (btnBuscar) {
  btnBuscar.addEventListener("click", async () => {
    const buscarMatricula = document.getElementById("buscarMatricula").value.trim();
  
    if (!buscarMatricula) {
      resultadoDiv.innerHTML = "⚠️ Ingresa una matrícula para buscar.";
      return;
    }
  
    try {
      const docRef = doc(db, "registros", buscarMatricula);
      const docSnap = await getDoc(docRef);
  
      if (docSnap.exists()) {
        const data = docSnap.data();
  
        const nombre = encodeURIComponent(data.nombre);
        const facultad = encodeURIComponent(data.facultad);
        const telefono = encodeURIComponent(data.telefono);
        const matricula = encodeURIComponent(buscarMatricula);
  
        // información básica
        let html = `
          🆔 <strong>Matrícula:</strong> ${buscarMatricula}<br>
          👤 <strong>Nombre:</strong> ${data.nombre}<br>
          🎓 <strong>Facultad:</strong> ${data.facultad}<br>
          📱 <strong>Teléfono:</strong> ${data.telefono}<br>
          📅 <strong>Fecha de registro:</strong> ${new Date(data.fecha.toDate()).toLocaleString()}<br><br>
          <a href="prestamo.html?matricula=${matricula}&nombre=${nombre}&facultad=${facultad}&telefono=${telefono}" class="btn-prestamo">📚 Realizar Préstamo</a><br><br>
        `;
  
        // Consulta en la colección de préstamos si existen registros para esta matrícula
        const prestamosRef = collection(db, "prestamos");
        const q = query(prestamosRef, where("matricula", "==", buscarMatricula));
        const querySnap = await getDocs(q);
  
        // Solo si existen préstamos, añade el botón "Ver Préstamos"
        if (!querySnap.empty) {
          html += `
            <a href="prestamoUsuario.html?matricula=${matricula}" class="btn-prestamo ml-2">📄 Ver Préstamos</a>
          `;
        }
  
        resultadoDiv.innerHTML = html;
  
      } else {
        resultadoDiv.innerHTML = "❌ No se encontró ningún usuario con esa matrícula.";
      }
    } catch (error) {
      console.error("Error en la búsqueda:", error);
      resultadoDiv.innerHTML = "❌ Ocurrió un error al buscar el usuario.";
    }
  });  
}

// Función para mostrar los registros
async function mostrarRegistros() {
  const registrosContainer = document.getElementById("registrosContainer");

  try {
    const registrosSnapshot = await getDocs(collection(db, "registros"));

    if (registrosSnapshot.empty) {
      registrosContainer.innerHTML = "<tr><td colspan='6'>No hay registros.</td></tr>";
      return;
    }

    // Mostrar primero los datos de usuarios sin esperar préstamos
    registrosSnapshot.forEach(registroDoc => {
      const data = registroDoc.data();
      const matricula = data.matricula;

      // Crear fila con datos básicos y un contenedor temporal para préstamos
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${matricula}</td>
        <td>${data.nombre}</td>
        <td>${data.facultad}</td>
        <td>${data.telefono}</td>
        <td>${new Date(data.fecha.toDate()).toLocaleString()}</td>
        <td id="prestamos-${matricula}"> Cargando...</td>
      `;
      registrosContainer.appendChild(row);

      // Luego cargar los préstamos de este usuario en segundo plano
      if (data.tienePrestamos) {
      const prestamosQuery = query(collection(db, "prestamos"), where("matricula", "==", matricula));
      getDocs(prestamosQuery).then(snapshot => {
        let html = "—";

        if (!snapshot.empty) {
          let totalLibros = 0;
          let fechasP = [];
          let fechasE = [];

          snapshot.forEach(doc => {
            const d = doc.data();
            totalLibros += d.libros?.length || 0;
            fechasP.push(new Date(d.fechaPrestamo.toDate()).toLocaleDateString());
            fechasE.push(new Date(d.fechaEntrega.toDate()).toLocaleDateString());
          });

          html = `
            📚 Libros: ${totalLibros}<br>
            📅 Préstamo: ${fechasP.join("<br>")}<br>
            ⏳ Entrega: ${fechasE.join("<br>")}
          `;
        }

        document.getElementById(`prestamos-${matricula}`).innerHTML = html;
      }).catch(error => {
        console.error(`Error al cargar préstamos para ${matricula}:`, error);
        document.getElementById(`prestamos-${matricula}`).innerHTML = "⚠️ Error al cargar";
      });
    } else {
      document.getElementById(`prestamos-${matricula}`).innerHTML = "—";
    }
    });

  } catch (error) {
    console.error("Error al obtener los registros:", error);
    registrosContainer.innerHTML = "<tr><td colspan='6'>Hubo un error al obtener los registros.</td></tr>";
  }
}


// Llamar la función para mostrar los registros cuando cargue la página
document.addEventListener("DOMContentLoaded", mostrarRegistros);