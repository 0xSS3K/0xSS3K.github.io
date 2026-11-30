import { slug as ghSlug } from 'github-slugger';

/**
 * remarkObsidian — translate the bits of Obsidian-flavoured markdown we use:
 *
 *   [[Note]] · [[Note|alias]] · [[Note#heading]]   → internal <a> links
 *   ![[image.png]]                                  → <img> (assets are copied by copyAttachments)
 *   ![[informe.pdf]]                                → embedded PDF viewer (see PdfViewer.astro)
 *   ![[demo.mp4]] · ![[demo.mp4|Título]]            → native <video> (poster/subs: demo.jpg, demo.vtt)
 *   ![](https://youtu.be/ID) · ![Título](…)         → lazy YouTube embed (see VideoEmbed.astro)
 *   > [!type] Title …                               → styled callout <div>
 *
 * Design guarantees:
 *   - Operates on the mdast, so anything inside fenced/inline CODE is untouched
 *     (the current notes only contain `[[`, `[!]` inside shell/C snippets).
 *   - A wikilink whose target can't be resolved degrades to PLAIN TEXT — it
 *     never throws and never fails the build.
 *   - No new dependencies: Node built-ins + github-slugger (already a dep).
 *
 * Receives the prebuilt maps (see src/lib/obsidian-links.ts) as its options.
 */
export default function remarkObsidian(maps = {}) {
  const { links, attachments, assetUrlBase = '/certs-assets' } = maps;

  // [[...]] or ![[...]] — non-greedy, single line.
  const WIKILINK_RE = /(!?)\[\[([^\]\n]+?)\]\]/g;

  function resolveLink(target) {
    if (!links || !target) return null;
    const base = target.split('/').pop().trim().toLowerCase();
    return links.get(base) ?? links.get(target.trim().toLowerCase()) ?? null;
  }

  function resolveAttachment(target) {
    if (!attachments) return null;
    const key = target.split('/').pop().trim().toLowerCase();
    const src = attachments.get(key);
    if (!src) return null;
    const fname = src.split(/[\\/]/).pop();
    return `${assetUrlBase}/${encodeURIComponent(fname)}`;
  }

  // Parse "target#heading|alias" into its parts.
  function parseTarget(inner) {
    let rest = inner.trim();
    let alias = null;
    const pipe = rest.indexOf('|');
    if (pipe !== -1) {
      alias = rest.slice(pipe + 1).trim();
      rest = rest.slice(0, pipe).trim();
    }
    let heading = null;
    const hash = rest.indexOf('#');
    if (hash !== -1) {
      heading = rest.slice(hash + 1).trim();
      rest = rest.slice(0, hash).trim();
    }
    return { target: rest, heading, alias };
  }

  // Expand one text node's string into a list of mdast inline nodes.
  function expandText(value) {
    const nodes = [];
    let last = 0;
    let m;
    WIKILINK_RE.lastIndex = 0;
    while ((m = WIKILINK_RE.exec(value))) {
      const [full, bang, inner] = m;
      if (m.index > last) {
        nodes.push({ type: 'text', value: value.slice(last, m.index) });
      }
      last = m.index + full.length;

      const { target, heading, alias } = parseTarget(inner);

      if (bang === '!') {
        // Embed: image attachment → <img>; otherwise fall back to a link/text.
        const asset = resolveAttachment(target);
        if (asset && VIDEO_RE.test(target)) {
          nodes.push(videoNode(target, alias));
          continue;
        }
        if (asset && /\.pdf$/i.test(target)) {
          nodes.push(pdfNode(asset, alias || target.split('/').pop().replace(/\.pdf$/i, '')));
          continue;
        }
        if (asset) {
          nodes.push({ type: 'image', url: asset, alt: alias || target, title: null });
          continue;
        }
        const url = resolveLink(target);
        if (url) {
          nodes.push(linkNode(url, heading, alias || target));
        } else {
          nodes.push({ type: 'text', value: full }); // leave unknown embed literal
        }
        continue;
      }

      // Plain wikilink.
      const url = resolveLink(target);
      const display = alias || target || heading || '';
      if (url) {
        nodes.push(linkNode(url, heading, display));
      } else {
        nodes.push({ type: 'text', value: display }); // broken link → plain text
      }
    }
    if (last < value.length) nodes.push({ type: 'text', value: value.slice(last) });
    return nodes;
  }

  function escapeHtml(v) {
    return String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  }

  // Block-level viewer. The link inside works without JavaScript; the client
  // script in PdfViewer.astro replaces it with the rendered pages.
  function pdfNode(url, title) {
    const u = escapeHtml(url);
    const t = escapeHtml(title);
    return {
      type: 'html',
      data: { block: true },
      value:
        `<div class="pdf-viewer" data-src="${u}" data-title="${t}">` +
        `<p class="pdf-viewer__fallback"><a href="${u}">${t} (PDF)</a></p></div>`,
    };
  }

  // ── Video ────────────────────────────────────────────────────────────
  const VIDEO_RE = /\.(mp4|webm)$/i;

  // Siblings that share the video's basename: demo.webm/demo.mp4 become
  // alternative <source>s, demo.jpg|webp|png the poster, demo.vtt subtitles.
  function sibling(base, exts) {
    for (const ext of exts) {
      const url = resolveAttachment(base + ext);
      if (url) return url;
    }
    return null;
  }

  function videoNode(target, alias) {
    const file = target.split('/').pop();
    const base = file.replace(VIDEO_RE, '');
    const sources = [
      ['.webm', 'video/webm'],
      ['.mp4', 'video/mp4'],
    ]
      .map(([ext, type]) => [resolveAttachment(base + ext), type])
      .filter(([url]) => url);
    const poster = sibling(base, ['.jpg', '.jpeg', '.webp', '.png', '.avif']);
    const subs = sibling(base, ['.vtt']);
    const title = alias || '';
    const label = escapeHtml(title || base);

    const html =
      `<figure class="video-embed">` +
      `<video controls playsinline preload="${poster ? 'none' : 'metadata'}"` +
      (poster ? ` poster="${escapeHtml(poster)}"` : '') +
      ` aria-label="${label}">` +
      sources.map(([url, type]) => `<source src="${escapeHtml(url)}" type="${type}">`).join('') +
      (subs ? `<track kind="subtitles" src="${escapeHtml(subs)}" srclang="es" label="Español">` : '') +
      `<a href="${escapeHtml(sources.at(-1)[0])}">Descargar el video</a>` +
      `</video>` +
      (title ? `<figcaption>${escapeHtml(title)}</figcaption>` : '') +
      `</figure>`;
    return { type: 'html', data: { block: true }, value: html };
  }

  // youtube.com/watch?v=ID · youtu.be/ID · /embed/ID · /shorts/ID · /live/ID,
  // optionally with ?t=90 / &t=1m30s / &start=90.
  function youtubeEmbed(raw) {
    let u;
    try { u = new URL(String(raw).trim()); } catch { return null; }
    const host = u.hostname.replace(/^(www|m|music)\./, '');
    let id = null;
    if (host === 'youtu.be') id = u.pathname.slice(1).split('/')[0];
    else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      id = u.searchParams.get('v') ?? u.pathname.match(/^\/(?:embed|shorts|live)\/([^/?#]+)/)?.[1] ?? null;
    }
    if (!id || !/^[\w-]{11}$/.test(id)) return null;
    const t = u.searchParams.get('t') ?? u.searchParams.get('start') ?? '';
    const m = t.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/);
    const start = m ? (+(m[1] || 0)) * 3600 + (+(m[2] || 0)) * 60 + (+(m[3] || 0)) : 0;
    return { id, start };
  }

  // Facade: only a thumbnail and a link until the visitor clicks play, so
  // YouTube's ~1 MB of JS and its cookies never load on page view.
  // Without JavaScript the link simply opens the video on YouTube.
  function youtubeNode({ id, start }, title) {
    const watch = `https://www.youtube.com/watch?v=${id}${start ? `&t=${start}s` : ''}`;
    const label = escapeHtml(title ? `Reproducir: ${title}` : 'Reproducir video');
    const html =
      `<figure class="video-embed">` +
      `<a class="yt-facade" href="${escapeHtml(watch)}" data-yt="${id}"` +
      (start ? ` data-start="${start}"` : '') +
      (title ? ` data-title="${escapeHtml(title)}"` : '') +
      ` aria-label="${label}">` +
      `<img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" width="480" height="360" loading="lazy" decoding="async">` +
      `<span class="yt-facade__play" aria-hidden="true"></span>` +
      `</a>` +
      (title ? `<figcaption>${escapeHtml(title)}</figcaption>` : '') +
      `</figure>`;
    return { type: 'html', data: { block: true }, value: html };
  }

  function linkNode(url, heading, text) {
    return {
      type: 'link',
      url: heading ? `${url}#${ghSlug(heading)}` : url,
      data: { hProperties: { className: ['wikilink'] } },
      children: [{ type: 'text', value: text }],
    };
  }

  // > [!type] Title  →  <div class="callout callout-type"> … </div>
  function transformCallout(blockquote) {
    const first = blockquote.children?.[0];
    if (first?.type !== 'paragraph' || !first.children?.length) return false;
    const head = first.children[0];
    if (head?.type !== 'text') return false;
    const cm = head.value.match(/^\[!([\w-]+)\]([+-]?)[ \t]*([^\n]*)/);
    if (!cm) return false;

    const type = cm[1].toLowerCase();
    const titleText = cm[3].trim();

    // Drop the marker line from the body paragraph.
    const nl = head.value.indexOf('\n');
    if (nl === -1) {
      first.children.shift();
      if (first.children.length === 0) blockquote.children.shift();
    } else {
      head.value = head.value.slice(nl + 1);
    }

    const titleNode = {
      type: 'paragraph',
      data: { hProperties: { className: ['callout-title'] } },
      children: [{ type: 'text', value: titleText || type.toUpperCase() }],
    };
    blockquote.children.unshift(titleNode);

    blockquote.data = blockquote.data || {};
    blockquote.data.hName = 'div';
    blockquote.data.hProperties = {
      className: ['callout', `callout-${type}`],
      'data-callout': type,
    };
    return true;
  }

  function walk(node) {
    if (!node || !Array.isArray(node.children)) return;

    const out = [];
    for (const child of node.children) {
      if (child.type === 'blockquote') {
        transformCallout(child);
        out.push(child);
        walk(child);
      } else if (child.type === 'text' && child.value.includes('[[')) {
        out.push(...expandText(child.value));
      } else if (child.type === 'image' && youtubeEmbed(child.url)) {
        // Obsidian's own syntax for embedding a YouTube video: ![](url)
        out.push(youtubeNode(youtubeEmbed(child.url), child.alt?.trim() || null));
      } else {
        walk(child); // code / inlineCode have no children → naturally skipped
        // PDF viewers and videos are block elements; they can't live inside
        // a <p>, so lift them out.
        if (child.type === 'paragraph' && child.children?.some((c) => c.data?.block)) {
          let rest = [];
          const flush = () => {
            if (rest.some((c) => c.type !== 'text' || c.value.trim())) out.push({ ...child, children: rest });
            rest = [];
          };
          for (const c of child.children) {
            if (c.data?.block) { flush(); out.push(c); } else rest.push(c);
          }
          flush();
        } else {
          out.push(child);
        }
      }
    }
    node.children = out;
  }

  return (tree) => walk(tree);
}
