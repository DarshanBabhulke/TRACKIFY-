document.addEventListener("DOMContentLoaded", () => {
    const registerForm = document.getElementById("admin-register-form");
    const loginForm = document.getElementById("admin-login-form");

    if (registerForm) {
        registerForm.addEventListener("submit", function (e) {
            e.preventDefault();

            let name = document.getElementById("admin-name").value;
            let email = document.getElementById("admin-email").value;
            let password = document.getElementById("admin-password").value;
            let confirmPassword = document.getElementById("admin-confirm-password").value;

            if (password !== confirmPassword) {
                alert("Passwords do not match!");
                return;
            }

            localStorage.setItem("adminEmail", email);
            localStorage.setItem("adminPassword", password);
            alert("Admin registered successfully! Please log in.");
            window.location.href = "admin-login.html";
        });
    }

    if (loginForm) {
        loginForm.addEventListener("submit", function (e) {
            e.preventDefault();

            let email = document.getElementById("admin-email").value;
            let password = document.getElementById("admin-password").value;
            let storedEmail = localStorage.getItem("adminEmail");
            let storedPassword = localStorage.getItem("adminPassword");

            if (email === storedEmail && password === storedPassword) {
                localStorage.setItem("adminLoggedIn", "true");
                alert("Login successful! Redirecting to Dashboard...");
                window.location.href = "index.html"; // Redirect to home page
            } else {
                alert("Invalid email or password. Please try again.");
            }
        });
    }
});
