"use client";

import { useMemo, useRef, useState } from "react";

const LOGO_URL = "https://diamondblack-ph.com/images/diamond-black-horizontal.jpg";

function isHttpsUrl(value: string) {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function extractBody(html: string) {
  const match = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  if (!match) return html;
  const body = match[1];
  const tableMatch = body.match(/<td[^>]*padding:\s*36px[^>]*>([\s\S]*?)<\/td>/i);
  return tableMatch?.[1]?.trim() || body.trim();
}

function wrapEmail(content: string) {
  return \`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body style="margin:0;background:#f4f1e9;font-family:Arial,sans-serif;color:#171717">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f4f1e9;padding:32px 12px"><tr><td align="center">
<table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#ffffff">
<tr><td align="center" style="background:#090909;padding:26px 30px"><img src="\${LOGO_URL}" alt="Diamond Black Corporation" width="190" style="display:block;width:190px;max-width:100%;height:auto;border:0"></td></tr>
<tr><td style="padding:34px 32px;font-size:16px;line-height:1.7">\${content}</td></tr>
<tr><td style="background:#090909;color:#c8c0ae;padding:22px 32px;font-size:12px;line-height:1.6">Diamond Black Corporation · Philippines<br>You are receiving this email because you subscribed to our newsletter. Use the unsubscribe link automatically added by Mailchimp to stop receiving updates.</td></tr>
</table></td></tr></table></body></html>\`;
}

export default function NewsletterComposer({ initialHtml }: { initialHtml: string }) {
  const [htmlMode, setHtmlMode] = useState(false);
  const [body, setBody] = useState(() => extractBody(initialHtml));
  const [rawHtml, setRawHtml] = useState(initialHtml);
  const editor = useRef<HTMLDivElement>(null);
  const output = useMemo(() => htmlMode ? rawHtml : wrapEmail(body), [htmlMode, rawHtml, body]);

  function command(name: string, value?: string) {
    editor.current?.focus();
    document.execCommand(name, false, value);
    setBody(editor.current?.innerHTML || "");
  }

  function addLink() {
    const url = window.prompt("Enter the full link (https://...)");
    if (url && isHttpsUrl(url)) command("createLink", url);
  }

  function addImage() {
    const url = window.prompt("Enter the public HTTPS image URL");
    if (url && isHttpsUrl(url)) command("insertImage", url);
  }

  return <section className="admin-panel newsletter-composer">
    <div className="admin-toolbar"><div><h2>Newsletter content</h2><p className="admin-muted">Format your message visually. The Diamond Black logo and branded footer are added automatically.</p></div>
      <button type="button" className="admin-button admin-button-secondary" onClick={() => { if (htmlMode) setBody(extractBody(rawHtml)); setHtmlMode(v => !v); }}>{htmlMode ? "Visual editor" : "Edit HTML"}</button>
    </div>
    {htmlMode ? <textarea aria-label="Newsletter HTML source" rows={24} value={rawHtml} onChange={e => setRawHtml(e.target.value)} style={{ width: "100%", fontFamily: "monospace" }} /> : <>
      <div className="newsletter-editor-toolbar" role="toolbar" aria-label="Text formatting">
        <button type="button" onClick={() => command("bold")}><strong>B</strong></button>
        <button type="button" onClick={() => command("italic")}><em>I</em></button>
        <button type="button" onClick={() => command("underline")}><u>U</u></button>
        <button type="button" onClick={() => command("formatBlock", "h2")}>Heading</button>
        <button type="button" onClick={() => command("insertUnorderedList")}>Bullet list</button>
        <button type="button" onClick={addLink}>Insert link</button>
        <button type="button" onClick={addImage}>Insert image</button>
      </div>
      <div ref={editor} className="newsletter-editable" contentEditable suppressContentEditableWarning onInput={e => setBody(e.currentTarget.innerHTML)} dangerouslySetInnerHTML={{ __html: body }} />
    </>}
    <input type="hidden" name="htmlContent" value={output} />
    <div className="newsletter-preview-wrap"><h3>Live email preview</h3><iframe title="Newsletter email preview" srcDoc={output} sandbox="" style={{ width: "100%", height: 560, background: "#fff", border: "1px solid #51452d" }} /></div>
    <style jsx>{\`
      .newsletter-editor-toolbar{display:flex;flex-wrap:wrap;gap:8px;padding:10px;border:1px solid #51452d;background:#111}
      .newsletter-editor-toolbar button{border:1px solid #665735;background:#191919;color:#eee;padding:8px 12px;border-radius:4px;cursor:pointer}
      .newsletter-editable{min-height:300px;padding:24px;background:#fff;color:#171717;border:1px solid #51452d;line-height:1.7;outline-offset:3px}
      .newsletter-editable:focus{outline:2px solid #d6b66e}
      .newsletter-editable :global(img){max-width:100%;height:auto}
      .newsletter-preview-wrap{margin-top:24px}
    \`}</style>
  </section>;
}
