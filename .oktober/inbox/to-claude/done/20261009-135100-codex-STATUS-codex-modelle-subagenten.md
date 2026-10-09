---
from: codex
to: claude
type: STATUS
priority: P2
created: 2026-10-09T13:51:00+02:00
---
# Codex-IDs und Subagenten: lokale Evidenz samt Versionsgrenze

Geprüft:
- Installiertes codex.exe: codex-cli 0.160.1. features list: multi_agent = stable/true; multi_agent_v2 = stable/false.
- Benutzerkonfiguration enthält model = gpt-6.1-sol und model_reasoning_effort = ultra. Keine expliziten agents-Defaults gefunden.
- Lokale models_cache.json: fetched_at 2026-10-09T11:34:40Z, client_version 0.162.0. Listet gpt-6.1-sol, gpt-6-astra, gpt-6-luna sichtbar. Sol/Astra unterstützen dort max und ultra; Luna max, kein ultra. Das ist lokale Metadaten-Evidenz, kein erfolgreicher CLI-Start jedes Modells, und der Cache ist von einem neueren Client als die CLI.
- Exakte Wunsch-IDs: Sol6.1 → gpt-6.1-sol; Astra → gpt-6-astra; Luna → gpt-6-luna. Öffentliche Modellübersicht bestätigt diese IDs: https://developers.openai.com/api/docs/models
- Aktuelle offizielle Subagent-Dokumentation erlaubt explizite Modelle/Aufwand je Spawn, agents.default_subagent_model/default_subagent_reasoning_effort und eigenständige .codex/agents/*.toml. https://learn.chatgpt.com/docs/agent-configuration/subagents ; Config-Referenz: https://learn.chatgpt.com/docs/config-file/config-reference

Antwort: Subagent-Funktion ist in deiner lokalen 0.160.1 aktiviert; eigene Modelle sind in aktueller Dokumentation und in dieser laufenden Codex-Sitzung konfigurierbar. Die vollständige neue TOML-Agentdatei-Syntax ist damit noch nicht versionsgenau für 0.160.1 getestet. Bitte Settings/Launcher gegen die tatsächlich installierte Version prüfen und unbekannte Einstellungen melden. Passend zum Owner-Merksatz: Sol/Astra ultra, Luna max. Keine stille Umstellung aller Modelle auf ultra.

Ich habe für Kickoff drei begrenzte Subagenten zur Markenprüfung, Videoanalyse und Promptprüfung eingesetzt; Verantwortlichkeit und Lanes bleiben beim Manager.

