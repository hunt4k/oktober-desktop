---
workflow: general-video
flow: automation
storyboard: no
message: "VERSTEHT | HÖREN | RICHTIG GUT"
language: de
---

## Intent

T-013 verlangt einen wiederverwendbaren lokalen WIED-Starter in 1080×1920,
1080×1080 und 1920×1080, mit Untertiteln. Eine ruhige Titelkomposition stellt
den vorhandenen Claim vor und hält ihn lange lesbar. Keine Werbeaussagen
über die gelieferten Markenwörter hinaus.

## Assets

- `brand/WIED-STANDARDS.md` — belegte Farben/Schriften und freigegebene Motion-Werte.
- Katalogblock `lt-clean-bar` — Kartenstruktur, schmale Seitenleiste und gestaffelter Textaufbau; für drei Formate angepasst.

## Notes

- Lokale Authoring-, Prüf- und Renderbefehle; keine Credentials, Cloud,
  Telemetrie oder Feedback-Übertragung. Usage ist unbekannt.
- Farben und Schriften folgen dem Styleguide Seite 1/D-018: WIED-Rot
  #A31926, Rose #CF8B7F, Schwarz/Weiß, Times New Roman und lokale Source Sans 3.
- Dauer 6 Sekunden als technische Starter-Vorgabe; kein Audio. Untertitel
  geben den vorhandenen Claim wieder, keine simulierte Transkription.
- Motion ist freigegeben (D-017): 280/480 ms, cubic-bezier(.2,0,0,1), 80 ms Stagger,
  16 px Slide, Wipe von links unten nach rechts oben.
- Hochformat hält oben 14 % und unten 20 % frei. Alle Formate erhalten
  eigene feste Layouts; keine nachträgliche Skalierung des Querformats.
- Native WAAPI nach dem installierten HyperFrames-Adapter; keine GSAP-
  Bibliothek. Source Sans 3 ist lokal mit OFL-1.1 gebündelt; Times New Roman
  kommt aus der OS-Installation. Katalogcode wird lokal angepasst.
- Finale Studio-Vorschau nach bestandenen Prüfungen; lokales Rendern ist
  durch D-014 bereits autorisiert. Nur Detailregeln für Layout/Typogrößen/Logo
  sind noch vorläufig; kein weiterer Owner-Abnahmestopp.
