// ===== DeliciasdaGeli — scripts compartilhados =====

const PHONE = "5585985287690";

// Formata número como moeda brasileira
function formatarBRL(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// Abre o WhatsApp com uma mensagem pronta
function abrirWhatsApp(texto) {
  const url = `https://wa.me/${PHONE}?text=${encodeURIComponent(texto)}`;
  window.open(url, "_blank");
}

/* ============================================================
   Página Aniversário (index.html): montagem do kit
   ============================================================ */

const btnPedido = document.getElementById("btn-docinhos");

if (btnPedido) {
  const totalEl = document.getElementById("total");
  const radiosTamanho = document.querySelectorAll('input[name="tamanho"]');
  const checkboxesRecheio = document.querySelectorAll('input[name="recheio"]');
  const radiosQtd = document.querySelectorAll('input[name="qtd"]');
  const checkboxesSabor = document.querySelectorAll('input[name="sabor"]');
  const radiosPedido = document.querySelectorAll('input[name="pedido"]');

  const fs = {
    massa: document.getElementById("fs-massa"),
    recheios: document.getElementById("fs-recheios"),
    tamanhos: document.getElementById("fs-tamanhos"),
    qtd: document.getElementById("fs-qtd"),
    sabores: document.getElementById("fs-sabores"),
  };

  function tipoPedido() {
    return document.querySelector('input[name="pedido"]:checked').value;
  }

  function precoBolo() {
    return parseFloat(document.querySelector('input[name="tamanho"]:checked').dataset.preco);
  }

  function precoDocinhos() {
    return parseFloat(document.querySelector('input[name="qtd"]:checked').dataset.preco);
  }

  function atualizarTotal() {
    const tipo = tipoPedido();
    let total = 0;
    if (tipo === "kit") total = precoBolo() + precoDocinhos();
    else if (tipo === "bolo") total = precoBolo();
    else total = precoDocinhos();
    totalEl.textContent = formatarBRL(total);
  }

  // Habilita/desativa as opções que não fazem parte do pedido
  function atualizarDisponibilidade() {
    const tipo = tipoPedido();
    fs.qtd.disabled = fs.sabores.disabled = tipo === "bolo";
    fs.massa.disabled = fs.recheios.disabled = fs.tamanhos.disabled = tipo === "docinhos";
  }

  // Limite de 2 recheios
  checkboxesRecheio.forEach((cb) => {
    cb.addEventListener("change", () => {
      const marcados = [...checkboxesRecheio].filter((c) => c.checked);
      if (marcados.length > 2) {
        cb.checked = false;
        alert("Escolha no máximo duas opções de recheio.");
      }
    });
  });

  // Limite de 2 sabores
  checkboxesSabor.forEach((cb) => {
    cb.addEventListener("change", () => {
      const marcados = [...checkboxesSabor].filter((c) => c.checked);
      if (marcados.length > 2) {
        cb.checked = false;
        alert("Escolha no máximo dois sabores.");
      }
    });
  });

  // Atualiza o total sempre que mudar tamanho do bolo ou quantidade de docinhos
  function aoMudarPedido() {
    atualizarDisponibilidade();
    atualizarTotal();
  }

  radiosPedido.forEach((rb) => rb.addEventListener("change", aoMudarPedido));
  radiosTamanho.forEach((rb) => rb.addEventListener("change", atualizarTotal));
  radiosQtd.forEach((rb) => rb.addEventListener("change", atualizarTotal));

  atualizarDisponibilidade();
  atualizarTotal();

  // Botão: abre o WhatsApp com o pedido do kit pronto
  btnPedido.addEventListener("click", () => {
    const tipo = tipoPedido();
    const linhas = ["Olá, Geli! Quero fazer um pedido 💖", ""];

    if (tipo !== "docinhos") {
      const [tamanho, , fatias] = document
        .querySelector('input[name="tamanho"]:checked')
        .value.split("|");
      const massa = document.querySelector('input[name="massa"]:checked').value;
      const recheios = [...checkboxesRecheio]
        .filter((c) => c.checked)
        .map((c) => c.value);

      linhas.push(
        "🎂 Bolo no acetato:",
        `  • Tamanho: ${tamanho} (${fatias})`,
        `  • Massa: ${massa}`,
        `  • Recheio(s): ${recheios.length ? recheios.join(" e ") : "a definir"}`,
        ""
      );
    }

    if (tipo !== "bolo") {
      const qtd = document.querySelector('input[name="qtd"]:checked').value;
      const sabores = [...checkboxesSabor]
        .filter((c) => c.checked)
        .map((c) => c.value);

      linhas.push(
        "🍬 Docinhos:",
        `  • Quantidade: ${qtd}`,
        `  • Sabor(es): ${sabores.length ? sabores.join(" e ") : "a definir"}`,
        ""
      );
    }

    linhas.push(`Total: ${totalEl.textContent}`);
    abrirWhatsApp(linhas.join("\n"));
  });
}

/* ============================================================
   Página Vulcões (vulcoes.html): quantidade por sabor + total
   ============================================================ */

const totalVulcoesEl = document.getElementById("total-vulcoes");

if (totalVulcoesEl) {
  const PRECO_VULCAO = 75;
  const cardsVulcao = document.querySelectorAll(".produto[data-nome]");

  function qtdDe(card) {
    return parseInt(card.querySelector(".qtd-valor").textContent, 10) || 0;
  }

  function atualizarTotalVulcoes() {
    let qtdTotal = 0;
    cardsVulcao.forEach((card) => (qtdTotal += qtdDe(card)));
    totalVulcoesEl.textContent = formatarBRL(qtdTotal * PRECO_VULCAO);
  }

  cardsVulcao.forEach((card) => {
    card.querySelectorAll(".qtd-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const valorEl = card.querySelector(".qtd-valor");
        let qtd = qtdDe(card);
        qtd += btn.dataset.acao === "plus" ? 1 : -1;
        if (qtd < 0) qtd = 0;
        valorEl.textContent = qtd;
        atualizarTotalVulcoes();
      });
    });
  });

  const btnTotalVulcoes = document.getElementById("btn-total-vulcoes");
  if (btnTotalVulcoes) {
    btnTotalVulcoes.addEventListener("click", () => {
      const linhas = ["Olá, Geli! Quero pedir bolos vulcão 🌋", ""];
      let qtdTotal = 0;

      cardsVulcao.forEach((card) => {
        const qtd = qtdDe(card);
        if (qtd > 0) {
          linhas.push(`• ${card.dataset.nome} — ${qtd} un (${formatarBRL(qtd * PRECO_VULCAO)})`);
          qtdTotal += qtd;
        }
      });

      if (qtdTotal === 0) {
        alert("Escolha pelo menos um bolo vulcão! 🌋");
        return;
      }

      linhas.push(
        "",
        `Total: ${formatarBRL(qtdTotal * PRECO_VULCAO)}`,
        "(cada bolo serve em média 12 fatias)"
      );
      abrirWhatsApp(linhas.join("\n"));
    });
  }

  atualizarTotalVulcoes();
}

/* ============================================================
   Menu de navegação (ambas as páginas): link ativo
   ============================================================ */

document.querySelectorAll(".menu a").forEach((link) => {
  link.addEventListener("click", () => {
    document.querySelectorAll(".menu a").forEach((l) => l.classList.remove("ativo"));
    link.classList.add("ativo");
  });
});