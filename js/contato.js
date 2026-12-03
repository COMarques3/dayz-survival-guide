// Valida os campos do formulário e apresenta mensagens acessíveis na própria página.

document.addEventListener("DOMContentLoaded", () => {
    const formulario = document.querySelector("#form-contato");
    const status = document.querySelector("#form-status");

    if (!formulario || !status) return;

    const campos = [
        {
            id: "nome",
            validar: campo => campo.value.trim().length >= 2,
            mensagem: "Informe seu nome, com pelo menos 2 caracteres."
        },
        {
            id: "email",
            validar: campo =>
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(campo.value.trim()),
            mensagem: "Informe um e-mail válido."
        },
        {
            id: "assunto",
            validar: campo => campo.value !== "",
            mensagem: "Selecione um assunto."
        },
        {
            id: "msg",
            validar: campo => campo.value.trim().length >= 10,
            mensagem: "Escreva uma mensagem com pelo menos 10 caracteres."
        }
    ];

    // Valida um campo individual e atualiza sua mensagem de erro.
    function validarCampo(item) {
        const campo = document.querySelector(`#${item.id}`);
        const erro = document.querySelector(`#erro-${item.id}`);
        const valido = item.validar(campo);

        campo.setAttribute("aria-invalid", String(!valido));
        erro.textContent = valido ? "" : item.mensagem;

        return valido;
    }

    campos.forEach(item => {
        const campo = document.querySelector(`#${item.id}`);

        campo.addEventListener("input", () => validarCampo(item));
        campo.addEventListener("change", () => validarCampo(item));
    });

    // Intercepta o envio para validar os campos e informar que o formulário é demonstrativo.
    formulario.addEventListener("submit", evento => {
        evento.preventDefault();
        status.textContent = "";
        status.className = "form-status";

        const resultados = campos.map(validarCampo);

        if (resultados.includes(false)) {
            formulario.querySelector('[aria-invalid="true"]')?.focus();
            return;
        }

        status.textContent =
            "Mensagem validada. Este formulário é demonstrativo e não envia dados para um servidor.";
        status.classList.add("form-success");

        formulario.reset();

        campos.forEach(item => {
            const campo = document.querySelector(`#${item.id}`);
            const erro = document.querySelector(`#erro-${item.id}`);
            campo.removeAttribute("aria-invalid");
            erro.textContent = "";
        });
    });
});
