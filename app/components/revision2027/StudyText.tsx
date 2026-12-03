import { cloneElement, Fragment, isValidElement, type ReactNode } from 'react';
import { WorksheetPopup, type WorksheetExcerpt } from './WorksheetPopup';

const excluded = new Set([
  'a', 'button', 'code', 'input', 'label', 'mark', 'option', 'pre', 'select', 'summary', 'svg', 'textarea',
]);

export function createStudyHighlighter(
  terms: readonly string[],
  rules: Readonly<Record<string, string>> = {},
  worksheet?: { name: string; excerpts: Readonly<Record<string, WorksheetExcerpt>> },
) {
  const expressions = [...new Set([...terms, ...Object.keys(worksheet?.excerpts ?? {})])].filter(Boolean).sort((a, b) => b.length - a.length).map(term => {
    const literal = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (rules[term]) return rules[term];
    if (/^[.A-Za-z][A-Za-z0-9 .-]*$/.test(term)) {
      const start = term.startsWith('.') ? '' : '(?<![A-Za-z0-9_])';
      return start + literal + '(?![A-Za-z0-9_])';
    }
    return literal;
  });
  const pattern = new RegExp(expressions.length ? '(' + expressions.join('|') + ')' : '(?!)', 'g');

  function markContent(node: ReactNode): ReactNode {
    if (typeof node === 'string') {
      const parts = node.split(pattern);
      if (parts.length === 1) return node;
      return parts.map((part, index) => {
        if (index % 2 === 0) return part;
        const excerpt = worksheet?.excerpts[part];
        return worksheet && excerpt
          ? <WorksheetPopup key={index} worksheet={worksheet.name} text={part} excerpt={excerpt} />
          : <mark className="u27-study-term" key={index}>{part}</mark>;
      });
    }
    if (Array.isArray(node)) {
      const children = node.map(markContent);
      return children.some((child, index) => child !== node[index]) ? children : node;
    }
    if (!isValidElement<{ children?: ReactNode; 'aria-hidden'?: boolean | string }>(node)) return node;
    if (worksheet && (node.props['aria-hidden'] === true || node.props['aria-hidden'] === 'true')) return node;
    if (node.type !== Fragment && (typeof node.type !== 'string' || excluded.has(node.type))) return node;
    const children = markContent(node.props.children);
    return children === node.props.children ? node : cloneElement(node, { children });
  }

  return markContent;
}
