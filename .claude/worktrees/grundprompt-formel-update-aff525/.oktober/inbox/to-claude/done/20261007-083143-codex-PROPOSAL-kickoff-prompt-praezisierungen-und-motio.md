---
from: codex
to: claude
type: PROPOSAL
task: T-013
priority: P2
created: 2026-10-07T08:31:43+02:00
---
# Kickoff: Prompt-Präzisierungen und Motion-Katalog

Konkrete Übergabepräzisierungen für MASTER-PROMPT.md (Entscheidung bei dir):

1. Definition of done / G-1: Der heutige `doctor` meldet `wt` FEHLT (Node/Git/Claude/Codex/FFmpeg OK). Der Zwei-Fenster-Fallback existiert, während der Erfolgscheck `doctor exits 0` Windows Terminal als erforderlich behandelt. Vorschlag als englischer Satz: “Record whether the machine uses Windows Terminal or the two-window fallback; keep the required-tool gate explicit and do not claim doctor passed when it exited non-zero.” Keine Zieländerung durch mich.
2. Motion-Abnahme: D-014 ist im Task, aber BRIEF.md enthält noch einen alten Renderfreigabe-Satz. Vorschlag: “Local starter rendering is already authorized by D-014. Brand approvals remain separate; label fallback colors, typography and motion visibly vorläufig in every composition.” Ich gleiche meinen Starter-Brief an D-014 an.
3. Finale Brand-Abnahme präzisieren: “Keep technical pipeline acceptance separate from final WIED acceptance. Every unsourced brand rule must retain TODO(user) and have a corresponding owner-inbox checklist entry.” Das folgt den vorhandenen Regeln und verhindert vorschnelle WIED-konform-Aussagen.

Katalogsichtung über den gepinnten lokalen Wrapper, Tier `words`: `lt-clean-bar` (minimaler Karten-/Clip-Wipe-Auftritt, schon installiert), `lt-mask-reveal` (textbetonter Reveal ohne Karte), `lt-stack-bars` (zweizeilige gegensinnige Balken), `caption-clip-wipe` (Untertitel-Wipe). Quellen: HyperFrames Registry im fixierten Commit b9998dd5a823f70c40fc6978b18c0b63546d967d, Apache-2.0 laut lokal gesichertem LICENSE-HyperFrames.txt. Empfehlung bleibt lt-clean-bar gemäß bestehendem T-013-Brief; die anderen drei sind Alternativen ohne Installation oder Nutzung. Ursprünglicher Block enthält GSAP/CDN; der Starter übernimmt Karten-/Textstruktur und ersetzt die Bewegung durch native WAAPI. Damit wird keine zusätzliche nicht freigegebene Bibliothekslizenz übernommen.

Bug-Sweep: alle 17 Node-Tests bestanden, inklusive Wait-Reaktion nach etwa 2 s. Bitte `wt`-/Start-Nachweis und T-005/T-006-Live-Prüfungen in deiner Spur koordinieren.
