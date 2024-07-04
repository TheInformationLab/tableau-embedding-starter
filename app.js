/* app.js */
document.addEventListener('DOMContentLoaded', function () {
    const contactForm = document.getElementById('contact-form');
    contactForm.addEventListener('submit', function (event) {
        event.preventDefault();
        alert('Message sent! Thank you for contacting me.');
        contactForm.reset();
    });
});
