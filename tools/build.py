#!/usr/bin/env python3
"""Genera il sito in più lingue a partire dalle pagine bilingui in src/.

    python3 tools/build.py             # scrive le pagine italiane alla radice, le altre nelle cartelle di lingua
    python3 tools/build.py --check     # controlla che le pagine pubblicate siano aggiornate
    python3 tools/build.py --segmenti  # scrive in tools/lang/segmenti.json i testi inglesi da tradurre

Le lingue oltre a italiano e inglese (tools/lingue.py) si ricavano dal testo inglese.

Le pagine in src/ contengono entrambe le lingue (<span lang="it"> / <span lang="en">).
Ogni pagina generata contiene una sola lingua, con titolo, descrizione, canonical e
hreflang propri: così Google indicizza separatamente la versione italiana e quella inglese.
Non modificare a mano le pagine alla radice o in en/: modificare src/ e rilanciare lo script.
"""
import hashlib
import json
import pathlib
import re
import sys

from bs4 import BeautifulSoup, Comment
from bs4.formatter import HTMLFormatter

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from i18n import ATTR_EN, JS_EN, ORG_DESC_EN, PAGES, SAME, SITE  # noqa: E402
from lingue import LANG_DIR, LINGUE, ORDINE, TRADOTTE, americano, dizionario, tag_di  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "src"
ASSET_DIRS = ("img/", "video/", "assets/", "fonts/")


class KeepOrder(HTMLFormatter):
    """Come il formatter "minimal" di BeautifulSoup, ma senza riordinare gli attributi né chiudere i tag vuoti con />."""

    def __init__(self):
        super().__init__(entity_substitution=HTMLFormatter.REGISTRY["minimal"].entity_substitution, void_element_close_prefix=None)

    def attributes(self, tag):
        return list(tag.attrs.items())


NOTICE = " Pagina generata da tools/build.py: modificare src/{} e rilanciare lo script. "


def fname(lang, name):
    return name if lang == "it" else PAGES[name]["en"]


def url(lang, name):
    """Indirizzo pubblico di una pagina (name = nome del file sorgente)."""
    f = fname(lang, name)
    return SITE + LINGUE[lang]["dir"] + ("" if f == "index.html" else f)


def rel(here, there, name):
    """Indirizzo relativo, da una pagina nella lingua here, della stessa pagina nella lingua there."""
    f = fname(there, name)
    f = "" if f == "index.html" else f
    if here == there:
        return f or "./"
    return ("" if here == "it" else "../") + LINGUE[there]["dir"] + f or "./"


RICHIESTI = {}  # testi inglesi chiesti dalle lingue tradotte (per --segmenti)


def tr(lang, s, errors, dove):
    """Traduce un testo inglese nella lingua lang."""
    if lang in ("it", "en") or not s.strip():
        return s
    if lang == "en-US":
        return americano(s)
    RICHIESTI.setdefault(s, dove)
    t = dizionario(lang).get(s)
    if t is None:
        errors.append(f"{dove}: manca la traduzione {lang} di {s[:80]!r}")
        return s
    if tag_di(t) != tag_di(s):
        errors.append(f"{dove}: nella traduzione {lang} di {s[:60]!r} i tag HTML non corrispondono")
    return t


def tr_json(lang, data, errors, dove):
    """Traduce i testi di un blocco JSON-LD e porta gli indirizzi nella cartella della lingua."""
    if isinstance(data, dict):
        return {k: (v if k.startswith("@") else tr_json(lang, v, errors, dove)) for k, v in data.items()}
    if isinstance(data, list):
        return [tr_json(lang, v, errors, dove) for v in data]
    if isinstance(data, str):
        if data.startswith(SITE + "en/"):
            return SITE + LINGUE[lang]["dir"] + data[len(SITE + "en/"):]
        if data.startswith(("http", "mailto:", "tel:", "+")) or data in SAME or not re.search(r"[a-z]", data):
            return data
        return tr(lang, data, errors, dove)
    return data


def version(path):
    return hashlib.md5((ROOT / path).read_bytes()).hexdigest()[:8]


def build_page(name, lang):
    src = (SRC / name).read_text(encoding="utf-8")
    soup = BeautifulSoup(src, "html.parser")
    meta = PAGES[name]
    srcl = "it" if lang == "it" else "en"  # lingua di partenza nelle pagine sorgente
    other = "en" if lang == "it" else "it"
    extra = lang not in ("it", "en")
    errors = []

    soup.html["lang"] = LINGUE[lang]["html"]
    if LINGUE[lang].get("rtl"):
        soup.html["dir"] = "rtl"

    # 1. Tiene solo la lingua della pagina.
    for el in soup.find_all(attrs={"lang": other}):
        if el.name != "html":
            el.decompose()
    for opt in soup.find_all("option", attrs={"data-it": True}):
        opt.string = tr(lang, opt["data-" + srcl], errors, name)
        del opt["data-it"]
        del opt["data-en"]

    # 1b. Altre lingue: ogni testo inglese diventa il testo tradotto.
    if extra:
        for el in soup.find_all(attrs={"lang": "en"}):
            if el.name == "html":
                continue
            if el.name == "script":
                data = tr_json(lang, json.loads(el.string), errors, name)
                el.string = json.dumps(data, ensure_ascii=False)
            else:
                src_html = el.decode_contents()
                t = tr(lang, src_html.strip(), errors, name)
                if t != src_html.strip():
                    lead = src_html[: len(src_html) - len(src_html.lstrip())]
                    trail = src_html[len(src_html.rstrip()):]
                    el.clear()
                    for node in list(BeautifulSoup(lead + t + trail, "html.parser").contents):
                        el.append(node)
            el["lang"] = LINGUE[lang]["html"]

    # 2. Testi alternativi delle immagini e etichette per i lettori di schermo.
    if lang != "it":
        for attr in ("alt", "aria-label"):
            for el in soup.find_all(attrs={attr: True}):
                v = el[attr]
                if v in ATTR_EN:
                    el[attr] = tr(lang, ATTR_EN[v], errors, name)
                elif v not in SAME:
                    errors.append(f"{name}: manca la traduzione inglese di {attr}={v!r} in tools/i18n.py")

    # 3. Selettore di lingua: link alla stessa pagina nell'altra lingua.
    for box in soup.select("div.lang"):
        box.clear()
        if "role" in box.attrs:
            del box["role"]
        box["aria-label"] = tr(lang, "Language", errors, name) if lang != "it" else "Lingua"
        det = soup.new_tag("details")
        summ = soup.new_tag("summary")
        summ.string = LINGUE[lang]["sigla"]
        det.append(summ)
        ul = soup.new_tag("ul")
        for code in ORDINE:
            li = soup.new_tag("li")
            a = soup.new_tag("a", href=rel(lang, code, name), hreflang=code, lang={"it": "it-IT", "en": "en-GB"}.get(code, LINGUE[code]["html"]))
            if LINGUE[code].get("rtl"):
                a["dir"] = "rtl"
            if code == lang:
                a["aria-current"] = "true"
            a.string = LINGUE[code]["nome"]
            li.append(a)
            ul.append(li)
        det.append(ul)
        box.append(det)

    # 4. Indirizzi interni e percorsi dei file per le pagine in en/.
    if lang != "it":
        pattern = re.compile(r"^(" + "|".join(re.escape(p) for p in PAGES) + r")(#.*)?$")
        for el in soup.find_all(href=True):
            m = pattern.match(el["href"])
            if m:
                el["href"] = PAGES[m.group(1)]["en"] + (m.group(2) or "")
        for attr in ("src", "href", "poster"):
            for el in soup.find_all(attrs={attr: True}):
                if el[attr].startswith(ASSET_DIRS):
                    el[attr] = "../" + el[attr]

    # 5. Versione dei file condivisi, perché i browser non usino copie vecchie.
    for el in soup.find_all(["link", "script"]):
        for attr in ("href", "src"):
            v = el.get(attr, "")
            base = v.split("?")[0]
            for asset in ("assets/style.css", "assets/site.js"):
                if base.endswith(asset):
                    el[attr] = f"{base}?v={version(asset)}"

    # 6. Intestazione: titolo, descrizione, anteprime social, canonical, hreflang.
    head = soup.head
    title = tr(lang, meta[srcl + "_title"], errors, name)
    desc = tr(lang, meta[srcl + "_desc"], errors, name)
    head.title.string = title

    def set_meta(key, val, value):
        tag = head.find("meta", attrs={key: val})
        if tag is None:
            errors.append(f"{name}: manca <meta {key}={val!r}>")
        else:
            tag["content"] = value

    set_meta("name", "description", desc)
    set_meta("property", "og:title", title)
    set_meta("property", "og:description", desc)
    set_meta("property", "og:url", url(lang, name))
    set_meta("property", "og:locale", LINGUE[lang]["og"])
    set_meta("property", "og:locale:alternate", "en_GB" if lang == "it" else "it_IT")
    canonical = head.find("link", rel="canonical")
    canonical["href"] = url(lang, name)
    for old in head.find_all("link", rel="alternate"):
        old.decompose()
    anchor = canonical
    for code, href in [(c, url(c, name)) for c in ORDINE] + [("x-default", url("en", name))]:
        link = soup.new_tag("link", rel="alternate", hreflang=code, href=href)
        anchor.insert_after(link)
        anchor.insert_after("\n")
        anchor = link
    if lang != "it":
        for script in head.find_all("script", type="application/ld+json"):
            data = json.loads(script.string)
            if data.get("@type") == "Organization":
                data["description"] = tr(lang, ORG_DESC_EN, errors, name)
                if data.get("url") == SITE and lang != "en":
                    data["url"] = url(lang, "index.html")
            script.string = json.dumps(data, ensure_ascii=False)

    # 6b. Testi usati dagli script del sito (moduli, avvisi), per le lingue oltre a italiano e inglese.
    if extra:
        for el in soup.find_all("script", src=True):
            if el["src"].split("?")[0].endswith("assets/site.js"):
                js = soup.new_tag("script")
                js.string = "window.BE_TR=" + json.dumps({s: tr(lang, s, errors, name + " (script)") for s in JS_EN}, ensure_ascii=False) + ";"
                el.insert_before(js)
                el.insert_before("\n")

    # 7. Avviso per chi apre il file generato.
    for c in soup.find_all(string=lambda s: isinstance(s, Comment) and "tools/build.py" in s):
        c.extract()
    head.insert(0, Comment(NOTICE.format(name)))

    leftover = soup.body.find_all(attrs={"lang": other}) if not extra else soup.body.find_all(attrs={"lang": ["it", "en"]})
    if leftover:
        errors.append(f"{name} ({lang}): restano elementi nell'altra lingua: {leftover[:3]}")
    return soup.decode(formatter=KeepOrder()), errors


def sitemap():
    out = ['<?xml version="1.0" encoding="UTF-8"?>',
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    for name in PAGES:
        if 'content="noindex"' in (SRC / name).read_text(encoding="utf-8"):
            continue
        for lang in ORDINE:
            out.append(f"  <url><loc>{url(lang, name)}</loc>")
            for code, href in [(c, url(c, name)) for c in ORDINE] + [("x-default", url("en", name))]:
                out.append(f'    <xhtml:link rel="alternate" hreflang="{code}" href="{href}"/>')
            out.append("  </url>")
    out.append("</urlset>")
    return "\n".join(out) + "\n"


def main():
    check = "--check" in sys.argv
    segmenti = "--segmenti" in sys.argv
    sources = sorted(p.name for p in SRC.glob("*.html"))
    errors = [f"src/{s}: pagina senza voce in tools/i18n.py" for s in sources if s not in PAGES]
    errors += [f"tools/i18n.py: {p} non esiste in src/" for p in PAGES if p not in sources]
    outputs = {}
    for name in PAGES:
        if name not in sources:
            continue
        for lang in ORDINE:
            html, errs = build_page(name, lang)
            errors += errs
            outputs[LINGUE[lang]["dir"] + fname(lang, name)] = html
    outputs["sitemap.xml"] = sitemap()
    if segmenti:
        LANG_DIR.mkdir(exist_ok=True)
        (LANG_DIR / "segmenti.json").write_text(json.dumps(RICHIESTI, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        print(f"Scritti {len(RICHIESTI)} testi da tradurre in tools/lang/segmenti.json")
        return
    if errors:
        print("\n".join(errors))
        sys.exit(1)
    stale = []
    for target, content in outputs.items():
        path = ROOT / target
        if check:
            if not path.exists() or path.read_text(encoding="utf-8") != content:
                stale.append(target)
        else:
            path.parent.mkdir(exist_ok=True)
            path.write_text(content, encoding="utf-8")
    if check and stale:
        print("Pagine non aggiornate (lanciare python3 tools/build.py):\n  " + "\n  ".join(stale))
        sys.exit(1)
    print(f"{'Controllate' if check else 'Scritte'} {len(outputs)} pagine.")


if __name__ == "__main__":
    main()
