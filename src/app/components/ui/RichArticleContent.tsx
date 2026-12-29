import { useMemo } from 'react';
import { CodeBlock } from './CodeBlock';

interface ContentSegment {
  kind: 'html' | 'code';
  html?: string;
  code?: string;
  language?: string;
  title?: string;
}

function isLegacyCodeWrapper(el: Element): { isWrapper: boolean; title?: string; language?: string; pre?: Element } {
  if (el.tagName !== 'DIV') return { isWrapper: false };
  const pre = el.querySelector(':scope > pre');
  if (!pre) return { isWrapper: false };
  const directChildren = Array.from(el.children);
  if (directChildren.length !== 2 || directChildren[1] !== pre) return { isWrapper: false };

  const header = directChildren[0];
  if (header.tagName !== 'DIV') return { isWrapper: false };
  const spans = header.querySelectorAll('span');
  const title = spans[0]?.textContent?.trim();
  const language = spans[1]?.textContent?.trim() || title;

  return { isWrapper: true, title, language, pre };
}

function extractCodeInfo(pre: Element): { code: string; language?: string } {
  const codeEl = pre.querySelector('code');
  const target = codeEl || pre;
  const className = `${pre.getAttribute('class') || ''} ${target.getAttribute('class') || ''}`;
  const langMatch = className.match(/(?:language|lang)-([a-zA-Z0-9_+#-]+)/);
  return {
    code: target.textContent || '',
    language: langMatch ? langMatch[1] : undefined,
  };
}

function parseArticleSegments(html: string): ContentSegment[] {
  if (typeof window === 'undefined' || !html) {
    return [{ kind: 'html', html }];
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(`<div id="__dr_root">${html}</div>`, 'text/html');
  const root = doc.getElementById('__dr_root');
  if (!root) return [{ kind: 'html', html }];

  const segments: ContentSegment[] = [];
  let htmlBuffer = '';

  const flushHtml = () => {
    if (htmlBuffer.trim()) {
      segments.push({ kind: 'html', html: htmlBuffer });
    }
    htmlBuffer = '';
  };

  for (const node of Array.from(root.childNodes)) {
    if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as Element;

      // Case 1: Standalone <pre>...</pre>
      if (el.tagName === 'PRE') {
        flushHtml();
        const { code, language } = extractCodeInfo(el);
        segments.push({ kind: 'code', code, language });
        continue;
      }

      // Case 2: Legacy wrapped dark code block <div><div><span>Title</span><span>Lang</span></div><pre>...</pre></div>
      const legacy = isLegacyCodeWrapper(el);
      if (legacy.isWrapper && legacy.pre) {
        flushHtml();
        const { code, language } = extractCodeInfo(legacy.pre);
        segments.push({
          kind: 'code',
          code,
          language: language || legacy.language,
          title: legacy.title,
        });
        continue;
      }

      // Case 3: Make any table horizontally scrollable on phones/tablets
      if (el.tagName === 'TABLE') {
        htmlBuffer += `<div class="dr-table-scroll">${el.outerHTML}</div>`;
        continue;
      }

      htmlBuffer += el.outerHTML;
    } else if (node.nodeType === Node.TEXT_NODE && node.textContent) {
      htmlBuffer += node.textContent;
    }
  }

  flushHtml();
  return segments;
}

export function RichArticleContent({ html, className = '' }: { html: string; className?: string }) {
  const segments = useMemo(() => parseArticleSegments(html), [html]);

  return (
    <div className={`dr-article-prose max-w-none ${className}`}>
      {segments.map((seg, idx) =>
        seg.kind === 'code' ? (
          <CodeBlock
            key={idx}
            code={seg.code || ''}
            language={seg.language}
            title={seg.title}
          />
        ) : (
          <div key={idx} dangerouslySetInnerHTML={{ __html: seg.html || '' }} />
        )
      )}
    </div>
  );
}
