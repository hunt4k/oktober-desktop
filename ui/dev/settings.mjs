import { createSettingsView } from '../views/settings.mjs';
import { createMockApi } from '../mock-api.mjs';

// Create a wrapped mock API that validates settings like the real API
function createWrappedMockApi() {
  const baseMockApi = createMockApi();

  // Wrap the settings.set method to add validation
  const originalSet = baseMockApi.settings.set.bind(baseMockApi);
  baseMockApi.settings.set = async (patch) => {
    // Validate like the real API
    if (patch.agents) {
      for (const [agent, options] of Object.entries(patch.agents)) {
        // Check if Luna + ultra (which is not allowed)
        if (options.model === 'gpt-6-luna' && options.effort === 'ultra') {
          throw new Error('gpt-6-luna unterstützt den Aufwand „ultra" nicht (möglich: max).');
        }
      }
    }
    // Call the original set method for other validations
    return originalSet(patch);
  };

  return baseMockApi;
}

async function main() {
  try {
    console.log('Creating mock API...');
    const api = createWrappedMockApi();
    console.log('Creating settings view...');
    const { root } = createSettingsView(api);
    console.log('Mounting to document...');
    document.body.appendChild(root);
    console.log('Settings view mounted');
  } catch (err) {
    console.error('Error:', err);
    const pre = document.createElement('pre');
    pre.style.whiteSpace = 'pre-wrap';
    pre.textContent = `Error: ${err.message}\n\n${err.stack}`;
    document.body.replaceChildren(pre);
  }
}

main();
