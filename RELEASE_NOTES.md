## v0.18.0

- **Nova forma de atualizar o Mudfish:** o plugin não consulta mais versão nem baixa atualização sozinho. O próprio Mudfish avisa quando há versão nova; você baixa o instalador Linux (`.sh`) pelo painel dele e o plugin instala.
- **Botão "Instalar atualização (.sh)"** na aba Mudfish (com o Mudfish instalado), com as instruções em tela. Ele abre o seletor de arquivos na pasta Downloads (só mostra `mudfish-X.Y.Z-linux-x86_64.sh`), pede confirmação, copia o arquivo para a pasta do plugin, dá permissão de execução e roda o instalador. O arquivo baixado não é apagado; se o serviço estava ligado, é religado no final.
- **Conferências:** o nome precisa ser `mudfish-X.Y.Z-linux-x86_64.sh`, o arquivo precisa parecer um instalador (script com mais de 1 MB) e uma versão mais antiga que a instalada é recusada, sempre com o motivo na tela.
- **Instalação nova:** volta a ser sempre a base 5.11.0, sem consultar versão na internet. O botão avançado agora se chama "Reinstalar Mudfish (base 5.11.0)" e avisa que substitui uma versão mais nova instalada pelo `.sh`.
- **Retirado:** o botão "Verificar atualização", o aviso e o botão "Atualizar para X" (Painel e aba Mudfish), a linha "Última versão" e a consulta automática ao abrir o plugin. Os endpoints `mudfish_check_update` e `mudfish_update` saíram do `main.py`.
- Textos novos nos 3 idiomas. Nenhum `.py` novo na raiz; nenhuma mudança no `build.yml`.
