import { Fragment } from "react";

function inlineMarkdown(text, keyPrefix) {
  const parts = String(text).split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={`${keyPrefix}-${i}`}>{part.slice(2, -2)}</strong>;
    }
    return <Fragment key={`${keyPrefix}-${i}`}>{part}</Fragment>;
  });
}

/**
 * Renders POS product descriptions that may include light Markdown
 * (headings, bold, bullet lists, paragraphs).
 */
export default function ProductDescription({ text, className = "df-pdp-desc" }) {
  const raw = String(text || "").trim();
  if (!raw) return null;

  const lines = raw
    .replace(/\r\n/g, "\n")
    .replace(/\\n/g, "\n")
    .split("\n");
  const blocks = [];
  let paragraph = [];
  let listItems = [];

  const flushParagraph = () => {
    if (!paragraph.length) return;
    const content = paragraph.join(" ").trim();
    if (content) {
      blocks.push({ type: "p", content });
    }
    paragraph = [];
  };

  const flushList = () => {
    if (!listItems.length) return;
    blocks.push({ type: "ul", items: listItems });
    listItems = [];
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      flushParagraph();
      flushList();
      continue;
    }

    const heading = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      flushParagraph();
      flushList();
      blocks.push({
        type: `h${heading[1].length}`,
        content: heading[2].trim(),
      });
      continue;
    }

    const bullet = trimmed.match(/^[-*•]\s+(.+)$/);
    if (bullet) {
      flushParagraph();
      listItems.push(bullet[1].trim());
      continue;
    }

    flushList();
    paragraph.push(trimmed);
  }

  flushParagraph();
  flushList();

  return (
    <div className={className}>
      {blocks.map((block, i) => {
        if (block.type === "h1" || block.type === "h2" || block.type === "h3") {
          const Tag = block.type;
          return (
            <Tag key={i} className="df-pdp-desc-title">
              {inlineMarkdown(block.content, `h-${i}`)}
            </Tag>
          );
        }
        if (block.type === "ul") {
          return (
            <ul key={i} className="df-pdp-desc-list">
              {block.items.map((item, j) => (
                <li key={j}>{inlineMarkdown(item, `li-${i}-${j}`)}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={i} className="df-pdp-desc-p">
            {inlineMarkdown(block.content, `p-${i}`)}
          </p>
        );
      })}
    </div>
  );
}
