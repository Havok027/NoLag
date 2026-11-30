import { FileSelectionType, openFilePicker } from "@decky/api";

/** Nome do instalador Linux do Mudfish (o seletor só mostra arquivos assim). */
export const MUDFISH_SH = /mudfish-\d+\.\d+\.\d+-linux-x86_64\.sh$/i;

/** Último trecho de um caminho (o nome do arquivo). */
export function baseName(p: string): string {
  const parts = (p || "").split("/");
  return parts[parts.length - 1] || "";
}

/**
 * Abre o seletor de arquivos do Decky na pasta indicada e devolve o caminho escolhido.
 * Cancelar rejeita a promessa: quem chama trata como "nada escolhido".
 */
export async function pickMudfishInstaller(startPath: string): Promise<string> {
  const fileType = (FileSelectionType as any)?.FILE ?? 0;
  const res = await openFilePicker(fileType, startPath, true, false, MUDFISH_SH);
  return res?.realpath || res?.path || "";
}
