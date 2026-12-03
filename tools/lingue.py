# Lingue del sito, usate da tools/build.py.
# Italiano e inglese stanno nelle pagine di src/. Le altre lingue si ricavano dal testo inglese:
# - inglese americano: ortografia americana, applicata da questo file;
# - francese, tedesco, spagnolo, arabo: traduzioni in tools/lang/<codice>.json ({"testo inglese": "traduzione"}).
# `python3 tools/build.py --segmenti` scrive in tools/lang/segmenti.json tutti i testi inglesi da tradurre.
import json
import pathlib
import re

LANG_DIR = pathlib.Path(__file__).resolve().parent / "lang"

# codice (hreflang) -> cartella, attributo lang, locale per i social, nome nel selettore, sigla
LINGUE = {
    "it": {"dir": "", "html": "it", "og": "it_IT", "nome": "Italiano", "sigla": "IT"},
    "en": {"dir": "en/", "html": "en", "og": "en_GB", "nome": "English (UK)", "sigla": "EN"},
    "en-US": {"dir": "us/", "html": "en-US", "og": "en_US", "nome": "English (US)", "sigla": "US"},
    "fr": {"dir": "fr/", "html": "fr", "og": "fr_FR", "nome": "Français", "sigla": "FR"},
    "de": {"dir": "de/", "html": "de", "og": "de_DE", "nome": "Deutsch", "sigla": "DE"},
    "es": {"dir": "es/", "html": "es", "og": "es_ES", "nome": "Español", "sigla": "ES"},
    "no": {"dir": "no/", "html": "nb", "og": "nb_NO", "nome": "Norsk", "sigla": "NO"},
    "sv": {"dir": "sv/", "html": "sv", "og": "sv_SE", "nome": "Svenska", "sigla": "SV"},
    "fi": {"dir": "fi/", "html": "fi", "og": "fi_FI", "nome": "Suomi", "sigla": "FI"},
    "ar": {"dir": "ar/", "html": "ar", "og": "ar_AE", "nome": "العربية", "sigla": "AR", "rtl": True},
}
ORDINE = list(LINGUE)
TRADOTTE = ("fr", "de", "es", "no", "sv", "fi", "ar")  # lingue con un file di traduzioni

# Ortografia britannica -> americana (solo parole intere, solo nel testo, mai negli indirizzi).
US = {
    "colour": "color", "colours": "colors", "coloured": "colored", "centre": "center", "centres": "centers",
    "centred": "centered", "metre": "meter", "metres": "meters", "centimetre": "centimeter",
    "centimetres": "centimeters", "millimetre": "millimeter", "millimetres": "millimeters",
    "storey": "story", "storeys": "stories", "jewellery": "jewelry", "grey": "gray", "greys": "grays",
    "enquiry": "inquiry", "enquiries": "inquiries", "enquire": "inquire", "favourite": "favorite",
    "honour": "honor", "harbour": "harbor", "catalogue": "catalog", "catalogues": "catalogs",
    "organise": "organize", "organised": "organized", "realise": "realize", "realised": "realized",
    "recognise": "recognize", "recognised": "recognized", "customise": "customize", "customised": "customized",
    "personalise": "personalize", "personalised": "personalized", "finalise": "finalize",
    "emphasise": "emphasize", "programme": "program", "programmes": "programs", "licence": "license",
    "aluminium": "aluminum", "mould": "mold", "moulded": "molded", "mouldings": "moldings",
    "moulding": "molding", "theatre": "theater", "theatres": "theaters", "fibre": "fiber",
    "labour": "labor", "neighbour": "neighbor", "neighbours": "neighbors", "behaviour": "behavior",
    "splendour": "splendor", "parlour": "parlor", "savour": "savor", "vapour": "vapor",
    "travelling": "traveling", "travelled": "traveled", "modelling": "modeling", "modelled": "modeled",
    "jewelled": "jeweled", "levelled": "leveled", "cancelled": "canceled", "labelled": "labeled",
    "practise": "practice", "analyse": "analyze", "defence": "defense", "plough": "plow",
    "artefact": "artifact", "artefacts": "artifacts", "sombre": "somber", "lustre": "luster",
    "sabre": "saber", "calibre": "caliber", "glamour": "glamour", "armour": "armor",
    "odour": "odor", "rumour": "rumor", "humour": "humor", "flavour": "flavor",
    "visualise": "visualize", "visualised": "visualized", "stabilise": "stabilize",
    "minimise": "minimize", "maximise": "maximize", "prioritise": "prioritize",
    "authorise": "authorize", "authorised": "authorized", "apologise": "apologize",
    "specialise": "specialize", "specialised": "specialized", "summarise": "summarize",
    "utilise": "utilize", "optimise": "optimize", "optimised": "optimized", "characterise": "characterize",
    "harmonise": "harmonize", "symbolise": "symbolize", "categorise": "categorize",
}
_US_RE = re.compile(r"\b(" + "|".join(sorted(US, key=len, reverse=True)) + r")\b", re.IGNORECASE)


def _us_word(m):
    w = m.group(0)
    r = US[w.lower()]
    if w.isupper():
        return r.upper()
    if w[0].isupper():
        return r[0].upper() + r[1:]
    return r


def americano(s):
    """Converte l'ortografia nel testo, lasciando intatti i tag HTML e i loro attributi."""
    parti = re.split(r"(<[^>]+>)", s)
    return "".join(p if p.startswith("<") else _US_RE.sub(_us_word, p) for p in parti)


_cache = {}


def dizionario(code):
    if code not in _cache:
        f = LANG_DIR / f"{code}.json"
        _cache[code] = json.loads(f.read_text(encoding="utf-8")) if f.exists() else {}
    return _cache[code]


def tag_di(s):
    """Tag e attributi di un testo: devono restare identici nella traduzione."""
    return sorted(re.findall(r"<[^>]+>", s))
