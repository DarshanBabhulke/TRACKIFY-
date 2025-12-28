<?php
$servername = "localhost";
$username = "root"; // Default XAMPP user
$password = ""; // Leave blank for XAMPP
$database = "contact_form"; // Your database name

// Create connection
$conn = new mysqli($servername, $username, $password, $database);

// Check connection
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}
?>
