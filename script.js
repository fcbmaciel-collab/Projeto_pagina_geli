// ===== Pedido pelo WhatsApp =====

const PHONE = "5585985287690";

// Formata número como moeda brasileira
function formatarBRL(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// ===== Elementos =====

const totalEl = document.getElementById("total");
const radiosTamanho = document.querySelectorAll('input[name="tamanho"]');
const checkboxesRecheio = document.querySelectorAll('input[name="recheio"]');
const radiosQtd = document.querySelectorAll('input[name="qtd"]');
const checkboxesSabor = document.querySelectorAll('input[name="sabor"]');
const radiosPedido = document.querySelectorAll('input[name="pedido"]');
const btnPedido = document.getElementById("btn-docinhos");

const fs = {
  massa: document.getElementById("fs-massa"),
  recheios: document.getElementById("fs-recheios"),
  tamanhos: document.getElementById("fs-tamanhos"),
  qtd: document.getElementById("fs-qtd"),
  sabores: document.getElementById("fs-sabores"),
};

// ===== Cálculo do total conforme a escolha do cliente =====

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

// ===== Limites de escolha =====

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

// ===== Atualizações em tempo real =====

function aoMudarPedido() {
  atualizarDisponibilidade();
  atualizarTotal();
}

radiosPedido.forEach((rb) => rb.addEventListener("change", aoMudarPedido));
radiosTamanho.forEach((rb) => rb.addEventListener("change", atualizarTotal));
radiosQtd.forEach((rb) => rb.addEventListener("change", atualizarTotal));

atualizarDisponibilidade();
atualizarTotal();

// Botão funcional: abre o WhatsApp com o pedido pronto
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

  const url = `https://wa.me/${PHONE}?text=${encodeURIComponent(linhas.join("\n"))}`;
  window.open(url, "_blank");
});

// ===== Menu de navegação: rolagem suave + link ativo =====
document.querySelectorAll(".menu a").forEach((link) => {
  link.addEventListener("click", () => {
    document.querySelector(".menu a.ativo")?.classList.remove("ativo");
    link.classList.add("ativo");
  });
});