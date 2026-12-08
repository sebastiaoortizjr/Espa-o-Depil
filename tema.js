// Aplica o tema salvo antes da primeira pintura, para a página não
// piscar no modo claro quando a escolha salva é o escuro.
// (o script principal, script.js, cuida do botão e de salvar a escolha)
(function () {
  try {
    var t = localStorage.getItem("kelly-tema");
    document.documentElement.setAttribute("data-tema", t === "escuro" ? "escuro" : "claro");
  } catch (e) {
    document.documentElement.setAttribute("data-tema", "claro");
  }
})();
