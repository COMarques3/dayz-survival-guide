// Ordena a tabela, atualiza as posições e gera as barras do Top 10 dinamicamente.

document.addEventListener("DOMContentLoaded", () => {
    const tabela = document.querySelector("#tabela-ranking");
    const listaBarras = document.querySelector("#lista-barras");

    if (!tabela || !listaBarras) return;

    const corpo = tabela.querySelector("tbody");
    const botoesOrdenacao = [
        ...tabela.querySelectorAll("thead button[data-sort]")
    ];
    const canvasGrafico = document.querySelector("#grafico-ranking");
    let graficoRanking = null;

    if (!corpo || !botoesOrdenacao.length) return;

    const linhas = [...corpo.querySelectorAll("tr")];

    linhas.forEach(linha => {
        const celulaPosicao = linha.cells[0];

        if (celulaPosicao) {
            linha.dataset.posicaoOriginal =
                celulaPosicao.textContent.match(/\d+/)?.[0] || "0";
        }
    });

    function paraNumero(texto) {
        return Number(
            texto
                .trim()
                .replace(/\./g, "")
                .replace(",", ".")
        ) || 0;
    }

    function paraMinutos(texto) {
        const horas = texto.match(/(\d+)\s*h/i);
        const minutos = texto.match(/(\d+)\s*m/i);

        return (horas ? Number(horas[1]) * 60 : 0) +
            (minutos ? Number(minutos[1]) : 0);
    }

    function valorDaCelula(linha, indice, tipo) {
        if (indice === 0) {
            return Number(linha.dataset.posicaoOriginal) || 0;
        }

        const texto = linha.cells[indice]?.textContent.trim() || "";

        if (tipo === "text") {
            return texto.toLocaleLowerCase("pt-BR");
        }

        if (tipo === "decimal") {
            return paraNumero(texto);
        }

        if (tipo === "time") {
            return paraMinutos(texto);
        }

        return paraNumero(texto);
    }

    // Ordena as linhas pelo tipo de dado definido no botão do cabeçalho.
    function ordenar(botao) {
        const cabecalho = botao.closest("th");
        const indice = cabecalho.cellIndex;
        const tipo = botao.dataset.sort;
        const crescente = cabecalho.getAttribute("aria-sort") !== "ascending";

        tabela.querySelectorAll("thead th").forEach(th => {
            th.removeAttribute("aria-sort");
        });

        cabecalho.setAttribute(
            "aria-sort",
            crescente ? "ascending" : "descending"
        );

        const linhasOrdenadas = [...corpo.querySelectorAll("tr")];

        linhasOrdenadas.sort((linhaA, linhaB) => {
            const valorA = valorDaCelula(linhaA, indice, tipo);
            const valorB = valorDaCelula(linhaB, indice, tipo);

            let comparacao;

            if (typeof valorA === "string" && typeof valorB === "string") {
                comparacao = valorA.localeCompare(valorB, "pt-BR");
            } else {
                comparacao = valorA - valorB;
            }

            return crescente ? comparacao : -comparacao;
        });

        linhasOrdenadas.forEach((linha, indice) => {
            corpo.appendChild(linha);
            if (linha.cells[0]) linha.cells[0].textContent = String(indice + 1);
        });
        gerarBarras();
    }

    function classeDeLargura(percentual) {
        const arredondado = Math.max(
            5,
            Math.min(100, Math.round(percentual / 5) * 5)
        );

        return `bar-fill-${arredondado}`;
    }

    // Calcula o Top 10 e reconstrói as barras a partir dos dados atuais da tabela.
    function gerarBarras() {
        const linhasPorAbates = [...corpo.querySelectorAll("tr")]
            .sort((linhaA, linhaB) => {
                return paraNumero(linhaB.cells[2].textContent) -
                    paraNumero(linhaA.cells[2].textContent);
            })
            .slice(0, 10);

        const maiorQuantidade = Math.max(
            1,
            ...linhasPorAbates.map(linha =>
                paraNumero(linha.cells[2].textContent)
            )
        );

        listaBarras.replaceChildren();

        linhasPorAbates.forEach(linha => {
            const jogador = linha.cells[1].textContent.trim();
            const kills = paraNumero(linha.cells[2].textContent);
            const percentual = (kills / maiorQuantidade) * 100;

            const linhaBarra = document.createElement("div");
            linhaBarra.className = "bar-row";

            const nome = document.createElement("span");
            nome.textContent = jogador;
            nome.title = jogador;

            const trilho = document.createElement("div");
            trilho.className = "bar-track";
            trilho.setAttribute(
                "role",
                "img"
            );
            trilho.setAttribute(
                "aria-label",
                `${jogador}: ${kills} eliminações`
            );

            const preenchimento = document.createElement("span");
            preenchimento.className =
                `bar-fill ${classeDeLargura(percentual)}`;
            preenchimento.setAttribute("aria-hidden", "true");

            const valor = document.createElement("strong");
            valor.textContent = String(kills);

            trilho.appendChild(preenchimento);
            linhaBarra.append(nome, trilho, valor);
            listaBarras.appendChild(linhaBarra);
        });

        // Chart.js complementa as barras nativas com uma comparação de eliminações e mortes.
        if (canvasGrafico && typeof Chart !== "undefined") {
            const rotulos = linhasPorAbates.map(linha => linha.cells[1].textContent.trim());
            const eliminacoes = linhasPorAbates.map(linha => paraNumero(linha.cells[2].textContent));
            const mortes = linhasPorAbates.map(linha => paraNumero(linha.cells[3].textContent));

            if (!graficoRanking) {
                graficoRanking = new Chart(canvasGrafico, {
                    type: "bar",
                    data: {
                        labels: rotulos,
                        datasets: [
                            { label: "Eliminações", data: eliminacoes },
                            { label: "Mortes", data: mortes }
                        ]
                    },
                    options: {
                        indexAxis: "y",
                        responsive: true,
                        maintainAspectRatio: false,
                        scales: {
                            x: { beginAtZero: true, ticks: { color: "#e7ece5" }, grid: { color: "#2b372d" } },
                            y: { ticks: { color: "#e7ece5" }, grid: { color: "#2b372d" } }
                        },
                        plugins: {
                            legend: { labels: { color: "#e7ece5" } },
                            title: { display: true, text: "Top 10 — eliminações e mortes", color: "#e7ece5" }
                        }
                    }
                });
            } else {
                graficoRanking.data.labels = rotulos;
                graficoRanking.data.datasets[0].data = eliminacoes;
                graficoRanking.data.datasets[1].data = mortes;
                graficoRanking.update();
            }
        }
    }

    botoesOrdenacao.forEach(botao => {
        botao.addEventListener("click", () => ordenar(botao));
    });

    gerarBarras();
});
