// Dev preview for T-008. Opens the project given as ?project=<path> with the
// real API, mounts both terminal views and exposes them for tests.
import { createTerminalView } from '../components/terminal-view.mjs';

const api = window.oktober;
const project = new URLSearchParams(location.search).get('project');
const views = {};
for (const agent of ['claude', 'codex']) {
  views[agent] = createTerminalView(agent, api);
  views[agent].attach(document.getElementById(agent));
  views[agent].setVisible(true);
}
api.projects.onState((state) => Object.values(views).forEach((v) => v.update(state)));
window.__terminalViews = views;
window.__openProject = async (path) => {
  const state = await api.projects.open(path);
  Object.values(views).forEach((v) => v.update(state));
  return state;
};
if (project) window.__openProject(project);
