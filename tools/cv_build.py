#!/usr/bin/env python3
"""Build about/cv/index.html from the Google Docs CV.

Usage: python3 tools/cv_build.py DOC.json [REPO_ROOT]

DOC.json is the "content" object returned by the Google Docs API
(documents.get) for the CV document. The page reuses the header and footer
of about/index.html so it matches the rest of the site. Private contact
lines (mobile, fax) are left out.
"""
import html
import json
import re
import sys
import urllib.parse
from datetime import date
from pathlib import Path

DOC_URL = "https://docs.google.com/document/d/1qyEX0KAqNiObY_p5ttIlsKg1rP7f8afr5axdUJCuwj0/"
PUBLICATION_LIST = "kix.qdj0p15f8bq4"
SKIP_LABELS = ("Mobile:", "Fax:")
DATE_ROW = re.compile(
    r"^\s*((?:\d{4}|[A-Z][a-z]+ \d{4})(?:\s*[–-]\s*(?:\d{4}|now|today|present|[A-Z][a-z]+ \d{4}))?)\s*\t+\s*(.*)$",
    re.S,
)


def real_url(url):
    if "google.com/url" in url:
        q = urllib.parse.parse_qs(urllib.parse.urlparse(url).query).get("q")
        if q:
            return q[0]
    return url


def para_text(p):
    return "".join(e.get("textRun", {}).get("content", "") for e in p["elements"])


def runs_html(p, strip_prefix=0):
    """Inline HTML for a paragraph; strip_prefix drops that many leading characters."""
    out = []
    skip = strip_prefix
    for e in p["elements"]:
        tr = e.get("textRun")
        if not tr:
            continue
        t = tr["content"].replace("\n", "").replace("\u000b", " ")
        if skip:
            cut = min(skip, len(tr["content"]))
            t = tr["content"][cut:].replace("\n", "").replace("\u000b", " ")
            skip -= cut
        t = t.replace("\t", " ")
        if not t:
            continue
        st = tr.get("textStyle", {})
        s = html.escape(t)
        if st.get("italic"):
            s = f"<em>{s}</em>"
        if st.get("bold") and t.strip():
            s = f"<strong>{s}</strong>"
        if st.get("link", {}).get("url"):
            s = f'<a href="{html.escape(real_url(st["link"]["url"]))}">{s}</a>'
        out.append(s)
    h = "".join(out)
    h = re.sub(r"</strong>(\s*)<strong>", r"\1", h)
    h = re.sub(r"</em>(\s*)<em>", r"\1", h)
    h = re.sub(r" {2,}", " ", h).strip()
    return h


def all_bold(p):
    rs = [e["textRun"] for e in p["elements"] if e.get("textRun") and e["textRun"]["content"].strip()]
    return bool(rs) and all(r.get("textStyle", {}).get("bold") for r in rs)


def slug(t):
    return re.sub(r"[^a-z0-9]+", "-", t.lower()).strip("-")[:40]


def build(doc):
    tab = doc["tabs"][0]["documentTab"] if "tabs" in doc else doc
    body = tab["body"]["content"]
    paras = [e["paragraph"] for e in body if "paragraph" in e]
    out, toc = [], []
    list_stack = []  # (listId, tag, level)
    row_open = False
    seen_name = False

    def close_lists(level=-1):
        while len(list_stack) > level + 1:
            _, tag, _ = list_stack.pop()
            out.append(f"</li></{tag}>")

    def close_row():
        nonlocal row_open
        if row_open:
            out.append("</div></div>")
            row_open = False

    for i, p in enumerate(paras):
        text = para_text(p)
        plain = text.strip()
        bullet = p.get("bullet")
        if not plain:
            continue  # blank lines separate items; they do not end lists
        if re.fullmatch(r"[_\s]+", plain) or plain in ("Curriculum Vitae",):
            continue
        if not seen_name and plain == "Prof. Panayiotis Zaphiris":
            seen_name = True
            continue
        if any(plain.startswith(lbl) for lbl in SKIP_LABELS):
            continue

        if bullet:
            close_row()
            lid = bullet["listId"]
            lvl = bullet.get("nestingLevel", 0)
            tag = "ol" if lid == PUBLICATION_LIST else "ul"
            if list_stack and list_stack[0][0] != lid and lvl == 0:
                close_lists()
            if len(list_stack) == lvl + 1:
                out.append("</li><li>")
            elif len(list_stack) < lvl + 1:
                while len(list_stack) < lvl + 1:
                    cls = ' class="pubs-cv"' if tag == "ol" else ""
                    out.append(f"<{tag}{cls}><li>")
                    list_stack.append((lid, tag, len(list_stack)))
            else:
                close_lists(lvl)
                out.append("</li><li>")
            out.append(runs_html(p))
            continue

        close_lists()
        bold = all_bold(p)
        if bold and (re.match(r"^\d+\.\s", plain) or plain.startswith("List of Publications")):
            close_row()
            title = re.sub(r"^\d+\.\s*", "", plain)
            sid = slug(title)
            toc.append((sid, title))
            out.append(f'<h2 id="{sid}">{html.escape(title).replace("/", "/<wbr>")}</h2>')
            continue
        if bold and re.match(r"^\([A-Z]\)\s", plain):
            close_row()
            out.append(f"<h3>{html.escape(plain)}</h3>")
            continue
        m = DATE_ROW.match(text)
        if m and m.group(2).strip():
            close_row()
            d = m.group(1)
            out.append(f'<div class="cvrow"><div class="d">{html.escape(d)}</div><div class="t">')
            out.append(runs_html(p, strip_prefix=len(text) - len(m.group(2))))
            row_open = True
            continue
        indent = p.get("paragraphStyle", {}).get("indentStart", {}).get("magnitude", 0)
        if row_open and (indent >= 36 or text.startswith("\t")):
            frag = runs_html(p)
            prev = re.sub(r"<[^>]+>", "", out[-1]).rstrip()
            starts_label = re.match(r"(Research project|Position in|Overall|Funded|Thesis|Supervisor|Sponsored|Awards|Cyprus University|The Institute|Department of|Higher Technical|University of|Education Development|City University|Wayne State|School of)", plain)
            if prev and (prev.endswith(",") or (not re.search(r"[.:;)]$", prev) and not starts_label)):
                out.append(" " + frag)  # the doc wraps long lines by hand
            else:
                out.append("<br>" + frag)
            continue
        close_row()
        if bold and len(plain) < 100:
            out.append(f'<h3>{html.escape(plain.rstrip(":"))}</h3>')
            continue
        out.append(f"<p>{runs_html(p)}</p>")
    close_lists()
    close_row()
    return "\n".join(out), toc


def main():
    doc = json.load(open(sys.argv[1], encoding="utf-8"))
    root = Path(sys.argv[2] if len(sys.argv) > 2 else ".")
    body, toc = build(doc)
    about = (root / "about/index.html").read_text(encoding="utf-8")
    head, rest = about.split("<main", 1)
    footer = rest.split("</main>", 1)[1]
    head = head.replace('href="../', 'href="../../').replace('src="../', 'src="../../')
    footer = footer.replace('href="../', 'href="../../')
    head = re.sub(r"<title>.*?</title>", "<title>Curriculum Vitae | Prof. Panayiotis Zaphiris</title>", head)
    head = re.sub(r'(<meta name="description" content=")[^"]*', r"\1Full curriculum vitae of Panayiotis Zaphiris: positions, education, research projects, supervision, service and publications.", head)
    head = re.sub(r'(<meta property="og:description" content=")[^"]*', r"\1Full curriculum vitae of Panayiotis Zaphiris: positions, education, research projects, supervision, service and publications.", head)
    head = re.sub(r'(<meta property="og:title" content=")[^"]*', r"\1Curriculum Vitae | Prof. Panayiotis Zaphiris", head)
    head = head.replace('href="https://zaphiris.org/about/"', 'href="https://zaphiris.org/about/cv/"')
    head = head.replace('content="https://zaphiris.org/about/"', 'content="https://zaphiris.org/about/cv/"')
    head = head.replace('aria-current=page>About', '>About').replace('<a href="../../about/">About</a>', '<a href="../../about/" aria-current=page>About</a>')
    css = """<style>
.cvrow{display:grid;grid-template-columns:9rem 1fr;gap:.25rem 1rem;padding:.45rem 0;border-bottom:1px solid var(--line)}
.cvrow .d{color:var(--soft);white-space:nowrap}
.cv h3{margin-top:1.6em}
.cv ol.pubs-cv{padding-left:1.6em}
.cv ol.pubs-cv li{margin-bottom:.6em}
.cv ul ul{margin:.25em 0}
.cvnote{color:var(--soft);font-size:.9em}
@media (max-width:40rem){.cvrow{grid-template-columns:1fr}.cvrow .d{font-size:.9em}}
@media print{header.top,footer,.jump,.cvnote{display:none}}
</style>
"""
    head = head.replace("</head>", css + "</head>", 1)
    jump = "".join(f'<li><a href="#{s}">{html.escape(t)}</a></li>' for s, t in toc)
    today = date.today()
    updated = f"{today.day} {today.strftime('%B %Y')}"
    page = (
        head
        + '<main id="main" tabindex="-1">\n'
        + '<div class="head"><div class="wrap"><h1>Curriculum Vitae</h1><p>Prof. Panayiotis Zaphiris, Rector of Cyprus University of Technology.</p></div></div>\n'
        + '<div class="wrap prose body cv">\n'
        + f'<p class="cvnote">Last updated {updated}. A shorter biography is on the <a href="../">About</a> page, and the publications are also listed by type on the <a href="../../publications/">Publications</a> page.</p>\n'
        + f'<nav class="jump" aria-label="CV sections"><ul>{jump}</ul></nav>\n'
        + body
        + "\n</div>\n</main>"
        + footer
    )
    out = root / "about/cv/index.html"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(page, encoding="utf-8")
    print(f"wrote {out} ({len(page)} bytes, {len(toc)} sections)")


if __name__ == "__main__":
    main()
