document.getElementById('loginForm').addEventListener('submit', function(event) {
    event.preventDefault();

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const errorMessage = document.getElementById('error-message');

    if (username === "Biblio-Eco" && password === "2025#Biblio") {
        window.location.href = "menu.html"; // Redirige directamente a Menu.html
    } else {
        errorMessage.textContent = "Usuario o contraseña incorrectos";
    }
});



