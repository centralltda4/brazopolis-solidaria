"use strict";

const foto = document.querySelector("#foto-capa");
foto.addEventListener("error", () => { foto.parentElement.hidden = true; });
if (foto.complete && foto.naturalWidth === 0) foto.parentElement.hidden = true;

for (const botao of document.querySelectorAll("[data-video]")) {
  const miniatura = botao.querySelector("img");
  miniatura.addEventListener("error", () => { miniatura.hidden = true; });
  if (miniatura.complete && miniatura.naturalWidth === 0) miniatura.hidden = true;
  botao.hidden = false;
  botao.addEventListener("click", () => {
    const video = document.createElement("iframe");
    video.title = botao.dataset.title;
    video.src = `https://www.youtube-nocookie.com/embed/${botao.dataset.video}?autoplay=1`;
    video.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    video.allowFullscreen = true;
    video.referrerPolicy = "strict-origin-when-cross-origin";
    botao.replaceWith(video);
    video.focus();
  });
}

const orientacaoValor = document.querySelector("#orientacao-valor");
const escolhas = document.querySelectorAll('input[name="valor-doacao"]');
const campoValorLivre = document.querySelector("#campo-valor-livre");
const valorLivre = document.querySelector("#valor-livre");
const copiarPix = document.querySelector("#copiar-pix");
const codigoPix = document.querySelector("#codigo-pix");
const instrucaoPix = document.querySelector("#pix-instrucao");
const statusPix = document.querySelector("#status-pix");
const pixBase = window.PIX_DOACAO?.copiaECola || "";
const camposPix = lerCamposPix(pixBase);
const camposConta = lerCamposPix(camposPix.get("26") || "");
const pixDisponivel = camposConta.get("00") === "BR.GOV.BCB.PIX"
  && Boolean(camposPix.get("59"))
  && camposPix.get("63") === crcPix(pixBase.slice(0, -4));

if (pixDisponivel) {
  document.querySelector("#pix-disponivel").hidden = false;
  document.querySelector("#checkout-indisponivel").hidden = true;
}

for (const escolha of escolhas) {
  escolha.addEventListener("change", atualizarPix);
}
valorLivre.addEventListener("input", atualizarPix);
atualizarPix();

function atualizarPix() {
  const escolha = document.querySelector('input[name="valor-doacao"]:checked').value;
  campoValorLivre.hidden = escolha !== "livre" || !pixDisponivel;
  const entrada = escolha === "livre" ? valorLivre.value.trim() : escolha;
  const valor = normalizarValor(entrada);
  codigoPix.value = entrada && !valor ? "" : valor ? gerarPixComValor(camposPix, valor) : pixBase;
  copiarPix.disabled = !pixDisponivel || !codigoPix.value;
  instrucaoPix.textContent = valor
    ? "O código Copia e Cola inclui o valor escolhido. Ao escanear o QR Code, informe o valor no app do banco."
    : "Ao escanear o QR Code ou colar o código, informe o valor no app do banco.";
  statusPix.textContent = entrada && !valor ? "Informe um valor válido a partir de R$ 1,00." : "";
  orientacaoValor.textContent = pixDisponivel
    ? "Escolha um valor sugerido ou informe outro valor a partir de R$ 1,00."
    : "Informe o valor da doação no checkout.";
}

copiarPix.addEventListener("click", async () => {
  const codigo = codigoPix.value;
  if (!pixDisponivel || !codigo) return;
  try {
    await navigator.clipboard.writeText(codigo);
    if (codigoPix.value === codigo) {
      statusPix.textContent = "Código copiado. Cole no Pix Copia e Cola do seu banco.";
    }
  } catch {
    if (codigoPix.value === codigo) {
      codigoPix.focus();
      codigoPix.select();
      statusPix.textContent = "Copie o código acima e cole no app do seu banco.";
    }
  }
});

function normalizarValor(entrada) {
  const texto = entrada.trim();
  // Aceita 20000,50 e a formatação brasileira 20.000,50.
  const semMilhares = /^\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?$/.test(texto)
    ? texto.replaceAll(".", "")
    : texto;
  if (!/^\d+(?:[,.]\d{1,2})?$/.test(semMilhares)) return null;
  const [inteiro, decimal = ""] = semMilhares.split(/[,.]/);
  const reais = inteiro.replace(/^0+(?=\d)/, "");
  if (reais === "0" || reais.length > 10) return null;
  return `${reais}.${decimal.padEnd(2, "0")}`;
}

function lerCamposPix(codigo) {
  const campos = new Map();
  for (let pos = 0; pos < codigo.length;) {
    const id = codigo.slice(pos, pos + 2);
    const tamanho = codigo.slice(pos + 2, pos + 4);
    const fim = pos + 4 + Number(tamanho);
    if (!/^\d{2}$/.test(id) || !/^\d{2}$/.test(tamanho) || fim > codigo.length || campos.has(id)) {
      return new Map();
    }
    campos.set(id, codigo.slice(pos + 4, fim));
    pos = fim;
  }
  return campos;
}

function gerarPixComValor(campos, valor) {
  const dados = new Map(campos);
  dados.delete("63");
  dados.set("54", valor);
  const corpo = Array.from(dados).sort(([a], [b]) => a.localeCompare(b))
    .map(([id, texto]) => id + String(texto.length).padStart(2, "0") + texto)
    .join("") + "6304";
  return corpo + crcPix(corpo);
}

function crcPix(corpo) {
  let crc = 0xffff;
  for (const byte of new TextEncoder().encode(corpo)) {
    crc ^= byte << 8;
    for (let i = 0; i < 8; i++) {
      crc = ((crc << 1) ^ (crc & 0x8000 ? 0x1021 : 0)) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

const mercadoPago = window.MERCADO_PAGO;
const recebedor = mercadoPago?.recebedor?.trim();
const checkout = lerLinkMercadoPago(mercadoPago?.url);

if (recebedor && checkout) {
  document.querySelector("#recebedor").textContent = recebedor;
  document.querySelector("#mercado-pago-link").href = checkout.href;
  document.querySelector("#checkout-indisponivel").hidden = true;
  document.querySelector("#checkout-disponivel").hidden = false;
}

function lerLinkMercadoPago(valor) {
  if (typeof valor !== "string" || !valor.trim()) return null;

  try {
    const url = new URL(valor.trim());
    const dominios = [
      "mpago.la", "www.mpago.la", "link.mercadopago.com.br", "www.link.mercadopago.com.br",
      "mercadopago.com.br", "www.mercadopago.com.br"
    ];
    const caminho = url.pathname.replace(/\/$/, "");
    if (url.protocol !== "https:" || url.port || url.username || url.password ||
        !dominios.includes(url.hostname) || !caminho) return null;
    return url;
  } catch {
    return null;
  }
}
