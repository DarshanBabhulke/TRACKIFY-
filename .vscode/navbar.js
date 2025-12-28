document.addEventListener("DOMContentLoaded", function () {
  // Highlight Active Page
  const navLinks = document.querySelectorAll(".nav-links a");
  navLinks.forEach(link => {
      if (link.href === window.location.href) {
          link.classList.add("active"); // Apply CSS styling to active link
      }
  });

  // Mobile Menu Toggle (If using a mobile responsive navbar)
  const menuToggle = document.querySelector(".menu-toggle");
  const navMenu = document.querySelector(".nav-links");

  if (menuToggle) {
      menuToggle.addEventListener("click", function () {
          navMenu.classList.toggle("show");
      });
  }

  // Smooth Scrolling for Internal Links (If using sections instead of separate pages)
  navLinks.forEach(link => {
      if (link.getAttribute("href").startsWith("#")) {
          link.addEventListener("click", function (e) {
              e.preventDefault();
              const targetId = link.getAttribute("href").substring(1);
              const targetElement = document.getElementById(targetId);
              if (targetElement) {
                  window.scrollTo({
                      top: targetElement.offsetTop - 80, // Adjust based on navbar height
                      behavior: "smooth"
                  });
              }
          });
      }
  });
});
