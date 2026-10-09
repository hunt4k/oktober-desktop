/**
 * Settings view (T-016): owner settings from window.oktober.settings
 * (Settings in src/contract.md). Errors from settings.set are German and are
 * shown next to the section they belong to; saving is locked while busy.
 */
import { el, button, showError } from '../dom.mjs';

export function createSettingsView(api) {
  let settings = null;
  const root = el('div', { class: 'settings-view' });
  const errorMessage = el('div', { class: 'error-message', hidden: true });
  const form = el('form', { onsubmit: (e) => e.preventDefault() });

  async function renderForm() {
    try {
      settings = await api.settings.get();
    } catch (err) {
      showError(err, errorMessage);
      form.replaceChildren(errorMessage);
      return;
    }

    const sections = [];

    // Hub and Projects paths section
    const folderErrors = el('div', { class: 'section-error', role: 'alert', hidden: true });
    sections.push(
      el('div', { class: 'settings-section' },
        el('h3', { class: 'settings-label', text: 'Ordner' }),
        folderErrors,
        el('div', { class: 'form-group' },
          el('label', { for: 'hubPath', text: 'Oktober-Ordner (Hub)' }),
          el('input', { id: 'hubPath', type: 'text', value: settings.hubPath || '', class: 'text-input' })),
        el('div', { class: 'form-group' },
          el('label', { for: 'projectsPath', text: 'Projektordner' }),
          el('input', { id: 'projectsPath', type: 'text', value: settings.projectsPath || '', class: 'text-input' })))
    );

    // Auto-start agents checkbox
    sections.push(
      el('div', { class: 'settings-section' },
        el('label', { class: 'checkbox-label' },
          el('input', { id: 'autoStartAgents', type: 'checkbox', checked: settings.autoStartAgents }),
          el('span', { text: 'Agenten beim Öffnen eines Projekts starten' })))
    );

    // Claude section
    const claudeErrors = el('div', { class: 'section-error', hidden: true });
    const claudeRestartDiv = el('div', { hidden: true, class: 'restart-buttons' });
    const claudeModelInput = el('input', {
      id: 'claude-model',
      type: 'text',
      value: settings.agents.claude.model,
      class: 'text-input'
    });
    claudeModelInput.setAttribute('list', 'claude-models');
    const claudeSubagentInput = el('input', {
      id: 'claude-subagent',
      type: 'text',
      value: settings.agents.claude.subagentModel,
      class: 'text-input'
    });
    claudeSubagentInput.setAttribute('list', 'claude-subagent-models');

    sections.push(
      el('div', { class: 'settings-section' },
        el('h3', { class: 'settings-label', text: 'Claude' }),
        claudeErrors,
        el('div', { class: 'form-group' },
          el('label', { for: 'claude-model', text: 'Modell' }),
          claudeModelInput,
          el('datalist', { id: 'claude-models' },
            ['opus', 'sonnet', 'haiku'].map(m => el('option', { value: m })))),
        el('div', { class: 'form-group' },
          el('label', { for: 'claude-effort', text: 'Aufwand' }),
          el('select', { id: 'claude-effort', class: 'select-input' },
            ['low', 'medium', 'high', 'xhigh', 'max'].map(e =>
              el('option', { value: e, selected: e === settings.agents.claude.effort, text: e })))),
        el('div', { class: 'form-group' },
          el('label', { for: 'claude-subagent', text: 'Subagenten-Modell' }),
          claudeSubagentInput,
          el('datalist', { id: 'claude-subagent-models' },
            ['sonnet', 'haiku', 'opus'].map(m => el('option', { value: m })))),
        claudeRestartDiv)
    );

    // Codex section
    const codexErrors = el('div', { class: 'section-error', hidden: true });
    const codexRestartDiv = el('div', { hidden: true, class: 'restart-buttons' });
    const codexModelInput = el('input', {
      id: 'codex-model',
      type: 'text',
      value: settings.agents.codex.model,
      class: 'text-input'
    });
    codexModelInput.setAttribute('list', 'codex-models');
    const codexSubagentInput = el('input', {
      id: 'codex-subagent',
      type: 'text',
      value: settings.agents.codex.subagentModel,
      class: 'text-input',
      placeholder: 'Codex entscheidet'
    });
    codexSubagentInput.setAttribute('list', 'codex-subagent-models');

    sections.push(
      el('div', { class: 'settings-section' },
        el('h3', { class: 'settings-label', text: 'Codex' }),
        codexErrors,
        el('div', { class: 'form-group' },
          el('label', { for: 'codex-model', text: 'Modell' }),
          codexModelInput,
          el('datalist', { id: 'codex-models' },
            ['gpt-6.1-sol', 'gpt-6-astra', 'gpt-6-luna'].map(m => el('option', { value: m })))),
        el('div', { class: 'form-group' },
          el('label', { for: 'codex-effort', text: 'Aufwand' }),
          el('select', { id: 'codex-effort', class: 'select-input' },
            ['low', 'medium', 'high', 'xhigh', 'max', 'ultra'].map(e =>
              el('option', { value: e, selected: e === settings.agents.codex.effort, text: e })))),
        el('div', { class: 'form-group' },
          el('label', { for: 'codex-subagent', text: 'Subagenten-Modell' }),
          codexSubagentInput,
          el('datalist', { id: 'codex-subagent-models' },
            ['gpt-6.1-sol', 'gpt-6-astra', 'gpt-6-luna'].map(m => el('option', { value: m })))),
        el('label', { class: 'checkbox-label' },
          el('input', { id: 'codex-full-access', type: 'checkbox', checked: settings.agents.codex.fullAccess !== false }),
          el('span', { text: 'Ohne Rückfragen arbeiten (Vollzugriff, keine Sandbox)' })),
        codexRestartDiv)
    );

    const successMessage = el('div', { class: 'success-message', hidden: true });
    let saving = false;
    const saveButton = button('Speichern', async () => {
      if (saving) return;
      saving = true;
      saveButton.disabled = true;
      saveButton.setAttribute('aria-busy', 'true');
      folderErrors.hidden = true;
      claudeErrors.hidden = true;
      codexErrors.hidden = true;
      successMessage.hidden = true;
      errorMessage.hidden = true;

      const hubPath = form.querySelector('#hubPath').value || null;
      const projectsPath = form.querySelector('#projectsPath').value || null;
      const autoStartAgents = form.querySelector('#autoStartAgents').checked;
      const claudeModel = form.querySelector('#claude-model').value;
      const claudeEffort = form.querySelector('#claude-effort').value;
      const claudeSubagent = form.querySelector('#claude-subagent').value;
      const codexModel = form.querySelector('#codex-model').value;
      const codexEffort = form.querySelector('#codex-effort').value;
      const codexSubagent = form.querySelector('#codex-subagent').value;
      const codexFullAccess = form.querySelector('#codex-full-access').checked;

      const patch = {
        hubPath,
        projectsPath,
        autoStartAgents,
        agents: {
          claude: { model: claudeModel, effort: claudeEffort, subagentModel: claudeSubagent },
          codex: { model: codexModel, effort: codexEffort, subagentModel: codexSubagent, fullAccess: codexFullAccess }
        }
      };

      try {
        await api.settings.set(patch);
        settings = await api.settings.get();
        successMessage.hidden = false;
        successMessage.textContent = 'Gespeichert. Gilt beim nächsten Agentenstart.';

        // Update restart buttons
        claudeRestartDiv.replaceChildren(
          button('Claude neu starten', async () => {
            try {
              await api.sessions.restart('claude');
              successMessage.textContent = 'Claude wird neu gestartet...';
            } catch (err) {
              showError(err, claudeErrors);
            }
          })
        );
        claudeRestartDiv.hidden = false;

        codexRestartDiv.replaceChildren(
          button('Codex neu starten', async () => {
            try {
              await api.sessions.restart('codex');
              successMessage.textContent = 'Codex wird neu gestartet...';
            } catch (err) {
              showError(err, codexErrors);
            }
          })
        );
        codexRestartDiv.hidden = false;
      } catch (err) {
        // settings.mjs messages start with the field they concern.
        const errMsg = err?.message || String(err);
        const target = /^(Oktober-Ordner|Projektordner)/.test(errMsg) ? folderErrors
          : /^Claude/.test(errMsg) ? claudeErrors
          : /^(Codex|gpt-)/.test(errMsg) || errMsg.includes(codexModel) ? codexErrors
          : errorMessage;
        showError(errMsg ? new Error(errMsg) : err, target);
      } finally {
        saving = false;
        saveButton.disabled = false;
        saveButton.removeAttribute('aria-busy');
      }
    }, { className: 'primary-button' });

    form.replaceChildren(
      errorMessage,
      ...sections,
      el('div', { class: 'form-actions' },
        saveButton),
      successMessage
    );
  }

  async function getAppInfo() {
    try {
      const info = await api.app.info();
      const footer = el('footer', { class: 'settings-footer' },
        el('span', { text: `Version ${info.version}` }));
      root.appendChild(footer);
    } catch (err) {
      // If app.info() fails, just skip the footer
    }
  }

  renderForm();
  getAppInfo();
  root.appendChild(form);

  return {
    root,
    update(state) {
      // May show whether agents are running from state.sessions
      // For now, this is a no-op
    }
  };
}
