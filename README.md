# Brazópolis Solidária

Página informativa estática com encaminhamento para o checkout do Mercado Pago. O pagamento e o acompanhamento das doações acontecem no Mercado Pago. O site não recebe dados bancários, confirmações de pagamento ou comprovantes.

## 1. Visualizar a página

Extraia o ZIP e abra `index.html`. As fotos e os vídeos dependem de internet. Para testar o player incorporado, use a página publicada por HTTPS. Enquanto os dois campos da conta estiverem vazios, a página informa que o link está em configuração.

## 2. Configurar o Mercado Pago PJ

1. Use a conta CNPJ indicada pelos responsáveis pela arrecadação. Entre no app Mercado Pago e procure **Link de pagamento → Seu link**. Esse é o link fixo que pode ser usado com vários doadores e permite que a pessoa informe o valor.
2. Copie o endereço gerado pelo app. Abra o link sem estar logado, confira o nome do recebedor e verifique quais opções de pagamento aparecem, inclusive Pix, se for a modalidade desejada.
3. Abra `mercado-pago-config.js` e preencha **recebedor** com o nome apresentado no checkout e **url** com o endereço público copiado do Mercado Pago. Não coloque senha, token, chave de API ou dados bancários no GitHub.
4. Abra o site e confirme que o botão leva ao mesmo checkout. Acompanhe confirmações, tarifas e disponibilidade dos recebimentos no painel da conta PJ.

[Instruções do Mercado Pago para criar o link reutilizável](https://www.mercadopago.com.br/blog/seu-link)

### Valores de doação

R$ 10, R$ 20 e R$ 50 são sugestões. A opção **Outro valor** deixa a escolha aberta. Em todos os casos, o doador digita o valor no checkout do Mercado Pago. O site não envia um valor pré-preenchido e não define valor mínimo ou máximo. A aceitação de valores depende das regras da conta e do meio de pagamento.

## 3. Subir o código no GitHub e publicar

1. Crie o repositório `brazopolis-solidaria`. Para hospedar no GitHub Pages usando GitHub Free, use um repositório público. Se estiver montando uma apresentação privada, continue usando o endereço da prévia privada.
2. Abra o repositório e entre em **Add file → Upload files**. Envie os arquivos extraídos, mantendo `index.html`, `estilo.css`, `site.js` e `mercado-pago-config.js` na raiz. Se o seu gerenciador exibir `.nojekyll`, envie esse arquivo vazio também. Clique em **Commit changes**.
3. Na versão pública da campanha, retire do `index.html` a linha `<meta name="robots" content="noindex, nofollow">` se quiser que o site apareça em buscadores.
4. Vá a **Settings → Pages**. Em **Source**, selecione **Deploy from a branch**. Escolha a branch **main**, a pasta **/(root)** e clique em **Save**.
5. Assim que aparecer **Visit site**, abra pelo celular e confirme o redirecionamento para o checkout. O GitHub Pages hospeda só a página informativa. Toda a transação financeira acontece no Mercado Pago.
6. Se depois você comprar um domínio, adicione-o em **Settings → Pages → Custom domain** e siga as instruções do GitHub para ajustar o DNS no painel do registrador. Depois de validar o domínio, ative **Enforce HTTPS**. O endereço gratuito do GitHub Pages já permite começar.

O fluxo de link reutilizável dispensa Render, Vercel e Supabase. Sem servidor ou banco de dados para configurar.

- [Publicar de uma branch no GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [Configurar domínio próprio no GitHub Pages](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)

## Atualizar ou retirar a opção de doação

Edite `mercado-pago-config.js` no GitHub e confirme o commit. Para retirar o checkout do site, esvazie o campo `url`. Se o link já foi distribuído fora do site, confirme no painel do Mercado Pago como desativá-lo na origem.
