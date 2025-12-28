document.addEventListener("DOMContentLoaded", function () {
    const contactForm = document.getElementById("contact-form");
    const successMessage = document.getElementById("success-message");

    contactForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const formData = new FormData(contactForm);

        fetch("contact_process.php", {
            method: "POST",
            body: formData
        })
        .then(response => response.text())
        .then(data => {
            successMessage.style.display = "block";
            successMessage.innerHTML = "<i class='fas fa-check-circle'></i> " + data;
            contactForm.reset();

            setTimeout(() => {
                successMessage.style.display = "none";
            }, 3000);
        })
        .catch(error => {
            alert("❌ Failed to send message. Please try again later.");
        });
    });
});
