/** Último trecho de um caminho (o nome do arquivo). */
export function baseName(p: string): string {
  const parts = (p || "").split("/");
  return parts[parts.length - 1] || "";
}
