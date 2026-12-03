// Pesquisa os cards por nome/calibre e filtra o catálogo conforme a etiqueta da arma.

document.addEventListener("DOMContentLoaded", () => {
    const cards = [
        ...document.querySelectorAll(
            ".weapon-card, .explosive-card, .m79-feature"
        )
    ];
    const campoBusca = document.querySelector("#weapon-search");
    const botoesFiltro = [
        ...document.querySelectorAll("[data-filter]")
    ];
    const contador = document.querySelector("#weapon-count");

    if (!cards.length || !campoBusca || !contador) return;

    let filtroAtual = "all";

    function normalizar(texto) {
        return texto
            .toLocaleLowerCase("pt-BR")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");
    }

    // Classifica cada card usando sua etiqueta, sem confundir rifles de caça com precisão.
    function obterCategoria(card) {
        const etiqueta = normalizar(
            card.querySelector(".tag")?.textContent || ""
        );

        if (
            card.classList.contains("explosive-card") ||
            card.classList.contains("m79-feature") ||
            etiqueta.includes("explosivo") ||
            etiqueta.includes("granada") ||
            etiqueta.includes("lancador")
        ) {
            return "explosives";
        }

        if (etiqueta.includes("pistola") || etiqueta.includes("revolver")) {
            return "pistol";
        }

        if (etiqueta.includes("espingarda")) {
            return "shotgun";
        }

        if (
            etiqueta.includes("fuzil de assalto") ||
            etiqueta.includes("carabina de assalto")
        ) {
            return "assault";
        }

        if (etiqueta === "rifle de precisao") {
            return "precision";
        }

        return "other";
    }

    // Combina a categoria selecionada com o termo de busca digitado.
    function aplicarFiltros() {
        const termo = normalizar(campoBusca.value.trim());
        let quantidadeVisivel = 0;

        cards.forEach(card => {
            const categoria = obterCategoria(card);
            const textoCard = normalizar(card.textContent);
            const categoriaCorresponde =
                filtroAtual === "all" || categoria === filtroAtual;
            const buscaCorresponde = textoCard.includes(termo);
            const mostrar = categoriaCorresponde && buscaCorresponde;

            card.hidden = !mostrar;

            if (mostrar) quantidadeVisivel++;
        });

        contador.textContent =
            `${quantidadeVisivel} item(ns) encontrado(s).`;
    }

    botoesFiltro.forEach(botao => {
        botao.addEventListener("click", () => {
            filtroAtual = botao.dataset.filter;

            botoesFiltro.forEach(outroBotao => {
                outroBotao.setAttribute(
                    "aria-pressed",
                    String(outroBotao === botao)
                );
            });

            aplicarFiltros();
        });
    });

    campoBusca.addEventListener("input", aplicarFiltros);
    aplicarFiltros();
});
