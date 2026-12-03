// Controla a abertura e o fechamento do menu em telas pequenas.

document.addEventListener("DOMContentLoaded", () => {
    const botao = document.querySelector(".menu-toggle");
    const menu = document.querySelector("#menu-principal");

    if (!botao || !menu) return;

    // Alterna o estado visual do menu e mantém os atributos de acessibilidade sincronizados.
    botao.addEventListener("click", () => {
        const estaAberto = botao.getAttribute("aria-expanded") === "true";

        botao.setAttribute("aria-expanded", String(!estaAberto));
        botao.setAttribute(
            "aria-label",
            estaAberto ? "Abrir menu" : "Fechar menu"
        );
        menu.classList.toggle("is-open", !estaAberto);
    });
});
