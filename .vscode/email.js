document.addEventListener("DOMContentLoaded", function () {
    // ✅ Initialize EmailJS with your Public Key
    emailjs.init("K9LiGqnl0g69thBUd"); // Replace with your EmailJS Public Key

    // ✅ Select the Contact Form and Success Message Box
    const contactForm = document.getElementById("contact-form");
    const successMessage = document.getElementById("success-message");

    contactForm.addEventListener("submit", function (event) {
        event.preventDefault(); // Prevent page reload on form submission

        // ✅ Get Input Field Values
        const userName = document.getElementById("name").value.trim();
        const userEmail = document.getElementById("email").value.trim();
        const subject = document.getElementById("subject").value.trim();
        const message = document.getElementById("message").value.trim();

        // ✅ Validate Inputs
        if (!userName || !userEmail || !subject || !message) {
            alert("⚠ All fields are required!");
            return;
        }

        // ✅ Prepare Email Data (Ensure variable names match your EmailJS template)
        const emailParams = {
            user_name: userName, // Must match {{user_name}} in EmailJS
            user_email: userEmail, // Must match {{user_email}} in EmailJS
            subject: subject, // Must match {{subject}} in EmailJS
            message: message // Must match {{message}} in EmailJS
        };

        // ✅ Send Email using EmailJS
        emailjs.send("service_wtqzewb", "template_usufpkb", emailParams, "K9LiGqnl0g69thBUd")
    .then(function (response) {
        console.log("✅ SUCCESS!", response.status, response.text);

        // ✅ Show Success Message
        successMessage.style.display = "block";
        successMessage.innerHTML = "<i class='fas fa-check-circle'></i> Message Sent Successfully!";

        // ✅ Reset Form
        contactForm.reset();

        // ✅ Hide Success Message After 3 Seconds
        setTimeout(() => {
            successMessage.style.display = "none";
        }, 3000);
    })
    .catch(function (error) {
        console.log("❌ FAILED...", error);
        alert("❌ Failed to send message. Please try again later.");
    });
    });
});
