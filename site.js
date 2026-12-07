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
const mensagemValorLivre = orientacaoValor.textContent;
const formatoReais = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const escolhas = document.querySelectorAll('input[name="valor-doacao"]');

for (const escolha of escolhas) {
  escolha.addEventListener("change", () => atualizarOrientacao(escolha.value));
  if (escolha.checked) atualizarOrientacao(escolha.value);
}

function atualizarOrientacao(valor) {
  orientacaoValor.textContent = valor === "livre"
    ? mensagemValorLivre
    : `Digite ${formatoReais.format(Number(valor))} no checkout do Mercado Pago.`;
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
