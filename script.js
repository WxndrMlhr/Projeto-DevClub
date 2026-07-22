const menuButton = document.querySelector(".menu-button");
const dropdownMenu = document.querySelector(".dropdown-menu");

menuButton.addEventListener("click", () => {

    const isActive = menuButton.classList.toggle("active");

    dropdownMenu.classList.toggle("active");

    menuButton.setAttribute("aria-expanded", isActive ? "true" : "false");

});

// fecha o menu ao clicar em qualquer link dele
dropdownMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
        menuButton.classList.remove("active");
        dropdownMenu.classList.remove("active");
        menuButton.setAttribute("aria-expanded", "false");
    });
});

// ===== Formulário de contato =====
// Aviso: este site é estático (sem backend), então o formulário NÃO envia
// e-mail de verdade ainda. Pra funcionar, seria preciso conectar a um
// serviço (ex: Formspree, EmailJS, ou uma rota própria de backend).
const contactForm = document.getElementById("contact-form");
const contactFormNote = document.getElementById("contact-form-note");

if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
        e.preventDefault();

        contactFormNote.textContent = "Mensagem pronta pra enviar! (conecte este formulário a um serviço de e-mail pra ativar o envio de verdade)";
        contactForm.reset();
    });
}

// ===== Scroll spy: destaca no menu qual seção está visível na tela =====
const navLinks = document.querySelectorAll(".nav-links a");
const sectionsWithId = document.querySelectorAll("main section[id]");

if (navLinks.length && sectionsWithId.length) {
    const scrollSpyObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;

                const matchingLink = document.querySelector(
                    `.nav-links a[href="#${entry.target.id}"]`
                );
                if (!matchingLink) return;

                navLinks.forEach((link) => link.classList.remove("active"));
                matchingLink.classList.add("active");
            });
        },
        {
            // considera a altura do header fixo (60px) e só "ativa" quando a seção
            // ocupa uma boa parte da tela (evita ficar trocando toda hora)
            rootMargin: "-70px 0px -60% 0px",
            threshold: 0,
        }
    );

    sectionsWithId.forEach((section) => scrollSpyObserver.observe(section));
}