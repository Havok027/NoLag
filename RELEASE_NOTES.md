## v0.18.1

- **Instalar atualização sem o seletor do Decky:** o seletor falhava no aparelho ("não foi possível abrir o seletor de arquivos"). Agora o plugin procura sozinho os instaladores `mudfish-X.Y.Z-linux-x86_64.sh` já baixados (Downloads, pasta inicial, Desktop, Documents e Downloads de apps Flatpak), ignora arquivos incompletos e mostra uma lista com a versão mais nova primeiro. Você escolhe o arquivo, toca em "Instalar atualização (.sh)" e confirma. Há o botão "Procurar de novo" para atualizar a lista depois de baixar.
- **Botões no padrão do plugin:** todos os botões (Painel, Wi-Fi, Mudfish e Conf) passam ao mesmo padrão dos cartões, com ícone e brilho de foco no controle. Ações que apagam (Desinstalar Mudfish e remover jogo salvo) ganham ícone vermelho. O botão liga/desliga do Painel também ganhou o brilho de foco, mantendo o verde quando ativo.
- Textos novos nos 3 idiomas (`mfFileNone`, `mfFileFound`, `mfFileRescan`); guia reescrito; `mfErrFilePicker` removido.
- READMEs ajustados (escolher na lista).
- `main.py`: `mudfish_list_installers` no lugar de `mudfish_download_dir`. Nenhum `.py` novo na raiz; nenhuma mudança no `build.yml`.
