import test from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import {
  buildParsedDocument,
  buildTrainingExcerpt,
  extractTextFromDocxXml,
  parseDocxArrayBuffer,
  parseMarkdownToPlainText,
} from './parser';

test('parseMarkdownToPlainText strips markup while keeping paragraphs and punctuation', () => {
  const md = `# Título Principal\n\nEste é um **texto importante** com [link](https://example.com), vírgulas e pontuação!\n\n- Primeiro item de lista.`;
  const parsed = parseMarkdownToPlainText(md);
  assert.equal(
    parsed,
    'Título Principal\n\nEste é um texto importante com link, vírgulas e pontuação!\n\nPrimeiro item de lista.'
  );
});

test('extractTextFromDocxXml and parseDocxArrayBuffer extract paragraphs faithfully', async () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
    <w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
      <w:body>
        <w:p><w:r><w:t>Primeiro parágrafo, com vírgula.</w:t></w:r></w:p>
        <w:p><w:r><w:t>Segundo parágrafo &amp; conclusão.</w:t></w:r></w:p>
      </w:body>
    </w:document>`;

  assert.equal(
    extractTextFromDocxXml(xml),
    'Primeiro parágrafo, com vírgula.\n\nSegundo parágrafo & conclusão.'
  );

  const zip = new JSZip();
  zip.file('word/document.xml', xml);
  const buffer = await zip.generateAsync({ type: 'arraybuffer' });
  const result = await parseDocxArrayBuffer(buffer);
  assert.equal(result, 'Primeiro parágrafo, com vírgula.\n\nSegundo parágrafo & conclusão.');
});

test('buildTrainingExcerpt slices paragraphs and limits words by preset', () => {
  const text = 'Um dois três quatro cinco.\n\nSeis sete oito nove dez.\n\nOnze doze treze.';
  const doc = buildParsedDocument('teste.txt', 'txt', 100, text);
  assert.equal(doc.paragraphs.length, 3);
  assert.equal(
    buildTrainingExcerpt(doc, 0, 1, 'full'),
    'Um dois três quatro cinco.\n\nSeis sete oito nove dez.'
  );
  assert.equal(
    buildTrainingExcerpt(doc, 1, 2, 'full'),
    'Seis sete oito nove dez.\n\nOnze doze treze.'
  );
});
