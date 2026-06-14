import { initializeApp } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-app.js";
import {getFirestore, collection, query, where, getDocs,doc, updateDoc, getDoc, deleteDoc} from "https://www.gstatic.com/firebasejs/10.9.0/firebase-firestore.js";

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

const params = new URLSearchParams(window.location.search);
const matricula = params.get("matricula");

const infoUsuario = document.getElementById("infoUsuario");
const listaPrestamos = document.getElementById("listaPrestamos");

if (!matricula) {
  infoUsuario.innerHTML = "<p>❌ Matrícula no proporcionada.</p>";
} else {
  infoUsuario.innerHTML = `<p>🔍 Mostrando préstamos para la matrícula: <strong>${matricula}</strong></p>`;
  cargarPrestamos();
}

async function cargarPrestamos() {
  try {
    listaPrestamos.innerHTML = "Cargando...";
    const prestamosRef = collection(db, "prestamos");
    const q = query(prestamosRef, where("matricula", "==", matricula));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      listaPrestamos.innerHTML = "<p>No hay préstamos registrados para este usuario.</p>";
      return;
    }

    let html = "";

    for (const docSnap of querySnapshot.docs) {
      const prestamo = docSnap.data();
      const prestamoId = docSnap.id;

      const fechaPrestamo = prestamo.fechaPrestamo?.toDate?.();
      const fechaEntrega = prestamo.fechaEntrega?.toDate?.();
      const totalLibros = prestamo.totalLibros ?? prestamo.libros?.length ?? 0;

      let librosHtml = "<ul>";
      for (const libro of prestamo.libros || []) {
        librosHtml += `<li>📘 <strong>${libro.titulo || "Título desconocido"}</strong> | ✍️ ${libro.autor || "Autor desconocido"} | 🔢 Código: ${libro.codigo}</li>`;
      }
      librosHtml += "</ul>";

      const renovaciones = (prestamo.renovaciones || []).map(f => {
        const d = new Date(f.seconds * 1000);
        return `📅 ${d.toLocaleDateString()}`;
      }).join("<br>") || "—";

      html += `
        <div class="card mb-3 p-3">
          <p><strong>📚 Libros Prestados:</strong></p>
          ${librosHtml}
          <p><strong>🧮 Total de libros:</strong> ${totalLibros}</p>
          <p><strong>📅 Fecha del Préstamo:</strong> ${fechaPrestamo ? fechaPrestamo.toLocaleDateString() : "No disponible"}</p>
          <p><strong>📦 Fecha de Entrega:</strong> ${fechaEntrega ? fechaEntrega.toLocaleDateString() : "No disponible"}</p>
          <p><strong>🔁 Renovaciones:</strong><br>${renovaciones}</p>
          <div class="d-flex justify-content-start align-items-center mt-2 gap-2">
          <button class="btn btn-primary devolver-btn mr-2" data-id="${prestamoId}">📤 Devolver libros</button>
          <button class="btn btn-warning renovar-btn mr-2" data-id="${prestamoId}">🔄 Renovar libros</button>
          <button class="btn btn-success imprimir-btn" data-id="${prestamoId}">🖨️ Imprimir Comprobante</button>
          </div>
        </div>
      `;
    }

    listaPrestamos.innerHTML = html;

    // Botón Devolver
    document.querySelectorAll(".devolver-btn").forEach(btn => {
      btn.addEventListener("click", async () => {
        const prestamoId = btn.dataset.id;
        const prestamoRef = doc(db, "prestamos", prestamoId);
        const prestamoSnap = await getDoc(prestamoRef);

        if (!prestamoSnap.exists()) {
          alert("❌ No se encontró el préstamo.");
          return;
        }

        const prestamo = prestamoSnap.data();

        try {
          for (const libro of prestamo.libros) {
            const libroRef = doc(db, "Libros", libro.codigo);
            const libroSnap = await getDoc(libroRef);
            if (libroSnap.exists()) {
              const actual = libroSnap.data().cantidad_libro || 0;
              await updateDoc(libroRef, { cantidad_libro: actual + 1 });
            }
          }

          await deleteDoc(prestamoRef);
          alert("✅ Libros devueltos con éxito.");
          cargarPrestamos();

          // Verificar si el usuario tiene más préstamos activos
const prestamosRef = collection(db, "prestamos");
const q = query(prestamosRef, where("matricula", "==", matricula));
const restantes = await getDocs(q);

if (restantes.empty) {
  const registroRef = doc(db, "registros", matricula);
  await updateDoc(registroRef, {
    tienePrestamos: false
  });
}

        } catch (err) {
          console.error("Error al devolver libros:", err);
          alert("❌ Hubo un error al devolver los libros.");
        }
      });
    });

    // Botón Renovar
    document.querySelectorAll(".renovar-btn").forEach(btn => {
      btn.addEventListener("click", async () => {
        const prestamoId = btn.dataset.id;
        const prestamoRef = doc(db, "prestamos", prestamoId);
        const prestamoSnap = await getDoc(prestamoRef);

        if (!prestamoSnap.exists()) {
          alert("❌ No se encontró el préstamo.");
          return;
        }

        const prestamo = prestamoSnap.data();
        const historial = prestamo.renovaciones || [];

        if (historial.length >= 2) {
          alert("❌ Ya has alcanzado el límite máximo de 2 renovaciones.");
          return;
        }

        const nuevaFecha = new Date();
        const nuevaEntrega = new Date(nuevaFecha);
        nuevaEntrega.setDate(nuevaEntrega.getDate() + 3);

        historial.push(nuevaFecha);

        try {
          await updateDoc(prestamoRef, {
            fechaPrestamo: nuevaFecha,
            fechaEntrega: nuevaEntrega,
            renovaciones: historial
          });
          alert("✅ Préstamo renovado con éxito.");
          cargarPrestamos();
        } catch (err) {
          console.error("❌ Error al renovar préstamo:", err);
          alert("❌ Hubo un error al renovar.");
        }
      });
    });

    // Botón Imprimir
    document.querySelectorAll(".imprimir-btn").forEach(btn => {
      btn.addEventListener("click", async () => {
        const prestamoId = btn.dataset.id;
        const prestamoRef = doc(db, "prestamos", prestamoId);
        const prestamoSnap = await getDoc(prestamoRef);

        if (!prestamoSnap.exists()) {
          alert("❌ No se encontró el préstamo.");
          return;
        }

        const prestamo = prestamoSnap.data();
        const fechaPrestamo = prestamo.fechaPrestamo?.toDate()?.toLocaleDateString() ?? "N/A";
        const fechaEntrega = prestamo.fechaEntrega?.toDate()?.toLocaleDateString() ?? "N/A";

        const librosHtml = (prestamo.libros || []).map(libro =>
          `<li>
            📘 <strong>${libro.titulo || "Título desconocido"}</strong><br>
            🔢 Código: ${libro.codigo}<br>
            ✍️ Autor: ${libro.autor || "Autor desconocido"}
          </li>`
        ).join("");

        const contenido = `
          <html>
            <head><title>Comprobante</title></head>
            <body>
              <h2>📄 Comprobante de Préstamo</h2>
              <p><strong>Matrícula:</strong> ${prestamo.matricula || "N/A"}</p>
              <p><strong>Nombre:</strong> ${prestamo.nombre || "N/A"}</p>
              <p><strong>Facultad:</strong> ${prestamo.facultad || "N/A"}</p>
              <p><strong>Teléfono:</strong> ${prestamo.telefono || "N/A"}</p>
              <p><strong>Libros Prestados:</strong></p>
              <ul>${librosHtml}</ul>
              <p><strong>Cantidad de Libros Prestados:</strong> ${prestamo.totalLibros || prestamo.libros?.length || 0}</p>
              <p><strong>Fecha del Préstamo:</strong> ${fechaPrestamo}</p>
              <p><strong>Fecha de Entrega:</strong> ${fechaEntrega}</p>
              <script>window.print();</script>
            </body>
          </html>
        `;

        const ventana = window.open("", "_blank");
        ventana.document.write(contenido);
        ventana.document.close();
      });
    });

  } catch (error) {
    console.error("❌ Error al cargar préstamos:", error);
    listaPrestamos.innerHTML = "<p>Error al cargar los préstamos.</p>";
  }
}