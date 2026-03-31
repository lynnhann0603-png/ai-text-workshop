// 临时存储从插件导入的文本（服务端内存中）
let importedText: string = "";

export function setImportedText(text: string) {
  importedText = text;
}

export function getImportedText(): string {
  return importedText;
}

export function clearImportedText(): string {
  const text = importedText;
  importedText = "";
  return text;
}
