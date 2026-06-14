import { getFirestore, doc, getDoc } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-firestore.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-app.js";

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

// Evento para el botón "Buscar"
document.addEventListener("click", async (e) => {
  if (e.target.classList.contains("buscarLibro")) {
    const libroDiv = e.target.closest(".libro");
    const codigoInput = libroDiv.querySelector(".codigoLibro");
    const infoLibro = libroDiv.querySelector(".infoLibro");

    const idLibro = codigoInput.value.trim();
    if (!idLibro) {
      infoLibro.textContent = "⚠️ Ingrese un código de libro.";
      return;
    }

    try {
      const docRef = doc(db, "Libros", idLibro);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        infoLibro.innerHTML = `
      <span class="tituloLibro">📘 <strong>Título:</strong> ${data.titulo}</span> 
      <span class="autorLibro">✍️ <strong>Autor:</strong> ${data.autor}</span> <br>
      <span class="disponiblesLibro">📦 Disponibles: ${data.cantidad_libro}</span>
`;

      } else {
        infoLibro.textContent = "❌ No se encontró el libro con ese código.";
      }
    } catch (error) {
      console.error("Error al buscar libro:", error);
      infoLibro.textContent = "❌ Error al buscar el libro.";
    }
  }
});
