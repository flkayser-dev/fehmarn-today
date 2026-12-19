"""Kategorie- und Gratis-Stichwörter. Wird von scrape.py und site/build.py genutzt.
Beschreibungen der Quellen werden nicht gespeichert, nur die gefundenen Stichwörter."""
import re

CATS = [
    ("Märkte", r"markt|flohmarkt|basar|bazar|trödel"),
    ("Kinder & Familie", r"kinder|familie|bücherzwerge|basteln|bastel|laterne|märchen|eltern"),
    ("Musik & Bühne", r"konzert|party|\bdj\b|disco|musik|jazz|\bchor|\bband\b|theater|comedy|lesung|\bkino|\bfilm|\bshow\b|kabarett|orgel"),
    ("Draußen & Führungen", r"führung|\btour\b|wanderung|radtour|natur|vogel|\bwatt|strand|deich|infocenter|kite|surf|segel"),
    ("Kurse & Workshops", r"workshop|kurs|yoga|malen|meditation|keramik|töpfer|schmuck|perlen|leinw|stricken|nähen"),
]
FREE_RX = r"eintritt (ist )?(frei|kostenfrei|kostenlos)|freier eintritt|kostenlos|kostenfrei|ohne eintritt"


def stichworte(text):
    """Nur die Stichwörter aus einem Text, die für Kategorie und Gratis-Erkennung zählen."""
    t = (text or "").lower()
    found = []
    for _, rx in CATS:
        found += [m.group(0) for m in re.finditer(rx, t[:300])]
    found += [m.group(0) for m in re.finditer(FREE_RX, t)]
    return " ".join(dict.fromkeys(w.strip() for w in found))
