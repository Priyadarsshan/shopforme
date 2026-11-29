import xss from "xss";

// Allows the tags/attributes TipTap's toolbar can actually produce (headings, bold,
// italic, lists, links, images, blockquotes) and strips everything else — scripts,
// event handlers, iframes, etc. Used on any admin-authored rich text before it's
// stored, since that HTML is later rendered on public pages via dangerouslySetInnerHTML.
const options = {
  whiteList: {
    h1: [], h2: [], h3: [], p: [], br: [], strong: [], b: [], em: [], i: [],
    ul: [], ol: [], li: [], blockquote: [],
    a: ["href", "target", "rel"],
    img: ["src", "alt", "class"],
  },
  stripIgnoreTag: true,
  stripIgnoreTagBody: ["script", "style"],
};

export const sanitizeHtml = (html) => (typeof html === "string" ? xss(html, options) : html);
