# PWA estático com atualização automática

Este pacote contém um exemplo funcional de PWA, em português, sem IA, banco de dados ou API externa.

## Arquivos incluídos

- `index.html`: tela de demonstração e ligações para os arquivos.
- `app.js`: registra o Service Worker, verifica atualizações e preserva respostas do exemplo.
- `sw.js`: cria cache offline versionado, atualiza e exclui somente os caches deste projeto.
- `style.css`: visual da demonstração.
- `manifest.webmanifest`: dados para instalação como aplicativo.
- `icon.svg`, `icon-192.png`, `icon-512.png`: ícones.

## Como instalar

1. Envie todos os arquivos para o **mesmo diretório** do seu site, mantendo seus nomes. O servidor precisa disponibilizar o site em **HTTPS** (ou `localhost` para testes).
2. Abra `index.html` pela hospedagem (não pelo endereço `file://`).
3. Em uma nova publicação, altere `const VERSAO = "v1"` em `sw.js` para `v2`, `v3` etc. **Publique todos os arquivos alterados juntos.**
4. Ao voltar para o site com internet, o navegador procurará a nova versão. Se houver uma resposta selecionada, mostrará um aviso em vez de interromper a atividade. Se não houver uma resposta selecionada, a tela recarregará automaticamente.

## Como adaptar ao seu PWA existente

**Não substitua seu `index.html`, `app.js` ou `style.css` existentes sem preservar o código do seu aplicativo.**

- No seu `index.html`, inclua o manifesto no `<head>`: `<link rel="manifest" href="./manifest.webmanifest">`.
- No seu `index.html`, ligue o arquivo de atualização: `<script src="./app.js" defer></script>` se `app.js` for o arquivo fornecido e não houver outro arquivo com o mesmo nome. Caso já exista um `app.js`, coloque o código de atualização dentro dele ou renomeie o arquivo fornecido e adapte a referência no HTML e na lista do cache.
- Adapte a lista `ARQUIVOS_DO_APP` em `sw.js` aos **arquivos reais** do seu PWA, incluindo todos os arquivos essenciais e removendo os que não existirem. Arquivos ausentes fazem a instalação do novo Service Worker falhar.
- Se já existir um `sw.js`, revise as regras de cache antes de substituí-lo para não interromper outros recursos offline do site.
- Para proteger o simulado real, faça com que `window.pwaPodeRecarregar()` devolva `true` somente quando não houver respostas ou outras ações em andamento. O código padrão bloqueia o recarregamento automático caso detecte alternativas marcadas.
- O salvamento local de resposta contido em `app.js` é **apenas para a pergunta de exemplo**. O simulado completo precisa salvar suas 50 respostas separadamente, conforme sua estrutura real.

## Atualização quando o usuário está no simulado

- O novo Service Worker é instalado em segundo plano.
- Com respostas marcadas, o aplicativo exibe **Atualizar agora** ou **Depois**.
- Quando não há respostas marcadas, a tela é atualizada automaticamente.
- Para segurança adicional, configure seu simulado para salvar as respostas antes de aplicar uma nova versão.

## Teste recomendado

1. Publique a versão `v1` e abra o PWA.
2. Escolha uma resposta de teste.
3. Altere um texto em `index.html` e `const VERSAO` para `v2`, publicando ambos.
4. Retorne à aba do PWA conectado à internet.
5. Com uma resposta marcada, o aviso de atualização aparecerá; selecione **Atualizar agora**.
6. Confirme que a resposta continua marcada após atualizar.
7. Teste sem resposta marcada; a atualização pode recarregar a página automaticamente.

## Limitações importantes

- Uma nova versão exige conexão com a hospedagem para ser baixada.
- A verificação ocorre ao abrir, retornar e, enquanto a aba permanecer visível, a cada 15 minutos. Não há garantia de atualização imediata em aparelhos suspensos ou sem rede.
- O navegador pode remover caches ou impedir armazenamento conforme espaço e políticas de privacidade.
- A experiência de instalação varia entre navegadores e sistemas operacionais.
- Em alguns tipos de hospedagem/CDN, a publicação dos arquivos pode não ficar disponível de forma simultânea. Publique com cuidado e valide no dispositivo.
