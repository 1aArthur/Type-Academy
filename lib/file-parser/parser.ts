import JSZip from 'jszip';
import { normalizeTargetText } from '@/lib/typing-engine/metrics';
import type { ParsedDocument } from '@/types/typing';

export type ExerciseSizePreset = 'short' | 'medium' | 'long' | 'full';

const TARGET_WORDS_BY_PRESET: Record<ExerciseSizePreset, number> = {
  short: 60,
  medium: 150,
  long: 350,
  full: Number.POSITIVE_INFINITY,
};

/**
 * Cleans Markdown syntax while preserving paragraphs, headings as readable lines,
 * punctuation, and natural prose structure.
 */
export function parseMarkdownToPlainText(markdown: string): string {
  const cleaned = markdown
    .replace(/```[\s\S]*?```/g, (block) => {
      return block.replace(/^```[^\n]*\n?/, '').replace(/```$/, '');
    })
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^>\s?/gm, '')
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(\*|_)(.*?)\1/g, '$2')
    .replace(/^[ \t]*[-*+][ \t]+/gm, '')
    .replace(/^---+$/gm, '');

  return normalizeTargetText(cleaned);
}

/**
 * Extracts paragraphs from a DOCX XML document string (`word/document.xml`).
 */
export function extractTextFromDocxXml(xmlString: string): string {
  const paragraphMatches = xmlString.match(/<w:p\b[^>]*>[\s\S]*?<\/w:p>/g);
  if (!paragraphMatches || paragraphMatches.length === 0) {
    const stripped = xmlString.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
    return normalizeTargetText(stripped);
  }

  const paragraphs: string[] = [];
  for (const pXml of paragraphMatches) {
    const withBreaks = pXml
      .replace(/<w:tab\b[^>]*\/>/g, ' ')
      .replace(/<w:br\b[^>]*\/>/g, '\n');

    const textRuns = withBreaks.match(/<w:t\b[^>]*>([\s\S]*?)<\/w:t>/g);
    if (!textRuns) continue;

    const line = textRuns
      .map((run) =>
        run
          .replace(/<w:t\b[^>]*>/, '')
          .replace(/<\/w:t>/, '')
          .replace(/&amp;/g, '&')
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>')
          .replace(/&quot;/g, '"')
          .replace(/&apos;/g, "'")
      )
      .join('');

    const trimmed = line.trim();
    if (trimmed.length > 0) {
      paragraphs.push(trimmed);
    }
  }

  return normalizeTargetText(paragraphs.join('\n\n'));
}

export async function parseDocxArrayBuffer(buffer: ArrayBuffer): Promise<string> {
  const zip = await JSZip.loadAsync(buffer);
  const docFile = zip.file('word/document.xml');
  if (!docFile) {
    throw new Error('Arquivo DOCX inválido: estrutura word/document.xml não encontrada.');
  }
  const xml = await docFile.async('string');
  const extracted = extractTextFromDocxXml(xml);
  if (!extracted) {
    throw new Error('Não foi possível extrair texto legível deste arquivo DOCX.');
  }
  return extracted;
}

export async function parsePdfArrayBuffer(buffer: ArrayBuffer): Promise<string> {
  const pdfjs = await import('pdfjs-dist');
  pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

  const loadingTask = pdfjs.getDocument({
    data: new Uint8Array(buffer),
    useSystemFonts: true,
  });

  const pdf = await loadingTask.promise;
  const pageTexts: string[] = [];

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();

    let lastY: number | null = null;
    const lines: string[] = [];
    let currentLine = '';

    for (const item of content.items) {
      if (!('str' in item)) continue;
      const textItem = item as { str: string; transform?: number[]; hasEOL?: boolean };
      const y = textItem.transform ? Math.round(textItem.transform[5]) : null;

      if (lastY !== null && y !== null && Math.abs(y - lastY) > 6) {
        if (currentLine.trim()) {
          lines.push(currentLine.trim());
        }
        // Detect larger vertical gap as paragraph break
        if (Math.abs(y - lastY) > 18) {
          lines.push('');
        }
        currentLine = textItem.str;
      } else {
        const needsSpace =
          currentLine.length > 0 &&
          !currentLine.endsWith(' ') &&
          !textItem.str.startsWith(' ') &&
          !/^[.,;:!?)]/.test(textItem.str);
        currentLine += (needsSpace ? ' ' : '') + textItem.str;
      }

      if (textItem.hasEOL && currentLine.trim()) {
        lines.push(currentLine.trim());
        currentLine = '';
      }

      if (y !== null) {
        lastY = y;
      }
    }

    if (currentLine.trim()) {
      lines.push(currentLine.trim());
    }

    const pageStr = lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
    if (pageStr) {
      pageTexts.push(pageStr);
    }
  }

  const combined = normalizeTargetText(pageTexts.join('\n\n'));
  if (!combined) {
    throw new Error(
      'Este PDF não contém texto selecionável (pode ser um documento digitalizado apenas como imagem).'
    );
  }
  return combined;
}

export function buildParsedDocument(
  fileName: string,
  fileType: ParsedDocument['fileType'],
  fileSizeBytes: number,
  rawNormalizedText: string
): ParsedDocument {
  const fullText = normalizeTargetText(rawNormalizedText);
  const paragraphs = fullText
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  const words = fullText ? fullText.split(/\s+/).filter(Boolean) : [];

  return {
    fileName,
    fileType,
    fileSizeBytes,
    fullText,
    paragraphs: paragraphs.length > 0 ? paragraphs : fullText ? [fullText] : [],
    wordCount: words.length,
    charCount: fullText.length,
  };
}

export async function parseUploadedFile(file: File): Promise<ParsedDocument> {
  const ext = file.name.split('.').pop()?.toLowerCase();
  if (ext !== 'txt' && ext !== 'md' && ext !== 'pdf' && ext !== 'docx') {
    throw new Error('Formato não suportado. Envie arquivos TXT, PDF, DOCX ou MD.');
  }

  if (file.size === 0) {
    throw new Error('O arquivo selecionado está vazio.');
  }

  let extracted = '';

  if (ext === 'txt') {
    extracted = normalizeTargetText(await file.text());
  } else if (ext === 'md') {
    extracted = parseMarkdownToPlainText(await file.text());
  } else if (ext === 'docx') {
    const buffer = await file.arrayBuffer();
    extracted = await parseDocxArrayBuffer(buffer);
  } else if (ext === 'pdf') {
    const buffer = await file.arrayBuffer();
    extracted = await parsePdfArrayBuffer(buffer);
  }

  if (!extracted) {
    throw new Error('O arquivo não possui texto válido para prática.');
  }

  return buildParsedDocument(file.name, ext, file.size, extracted);
}

/**
 * Selects paragraphs between [startParagraphIndex, endParagraphIndex] inclusive
 * and truncates cleanly by word boundary according to ExerciseSizePreset.
 */
export function buildTrainingExcerpt(
  doc: ParsedDocument,
  startParagraphIndex: number,
  endParagraphIndex: number,
  sizePreset: ExerciseSizePreset
): string {
  if (doc.paragraphs.length === 0) return '';

  const safeStart = Math.max(0, Math.min(startParagraphIndex, doc.paragraphs.length - 1));
  const safeEnd = Math.max(safeStart, Math.min(endParagraphIndex, doc.paragraphs.length - 1));
  const selectedText = doc.paragraphs.slice(safeStart, safeEnd + 1).join('\n\n');

  const maxWords = TARGET_WORDS_BY_PRESET[sizePreset];
  if (!Number.isFinite(maxWords)) {
    return selectedText;
  }

  const tokens = selectedText.match(/\S+|\s+/g) ?? [];
  let wordCount = 0;
  let result = '';

  for (const token of tokens) {
    if (/\S/.test(token)) {
      if (wordCount >= maxWords) break;
      wordCount++;
    }
    result += token;
  }

  return result.trim();
}
