document.getElementById("user-login-form").addEventListener("submit", function(e) {
    e.preventDefault();

    const email = document.getElementById("user-email").value;
    const password = document.getElementById("user-password").value;

    // Basic validation (you can add real authentication here)
    if (email === "test@example.com" && password === "123456") {
        alert("Login successful!");
        window.location.href = "index.html"; // Redirect
    } else {
        alert("Invalid email or password!");
    }
});
