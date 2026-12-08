// Aplica o tema salvo antes da primeira pintura, para a página não
// piscar no modo claro quando a escolha salva é o escuro.
// (o script principal, script.js, cuida do botão e de salvar a escolha)
(function () {
  try {
    if (localStorage.getItem("espaco-depil-tema") === "escuro") {
      document.documentElement.setAttribute("data-tema", "escuro");
    }
  } catch (e) {}
})();
