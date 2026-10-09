# Codex kickoff review additions

Prepared for the Boss review of the Oktober Desktop master prompt.
These are proposals; the Boss owns the final contract and task assignments.

## Interactive sessions and delivery

Define observable session states separately: starting, interactive-ready,
working, waiting for owner approval, stopped and failed. A PTY spawn or an
echoed line is not evidence that an agent consumed an owner message.

Track delivery to each recipient independently. A message to both agents can
succeed for one and remain pending for the other; retain the unsent text and
show its status. Specify whether input is queued or injected while an agent
is working, running a shell tool, or waiting on an approval. Preserve CLI
authentication and permission prompts.

Test input in all those states with harmless process fixtures. Then record a
separate live-agent check demonstrating that each agent acknowledges a
unique owner message. The mock and the real API must share subscription,
error and lifecycle behavior, not only method names.

## Protocol and process boundaries

Reuse a reviewed, versioned copy of the Oktober protocol library, bundled with
the application. Opening a project reads its data and must not execute
JavaScript supplied by that project in Electron's main process. Require
explicit trust before any alternative that executes external hub/project
modules. Document the supported protocol version and incompatibility errors.
Pass explicit project roots into operations instead of changing the main
process working directory. Test two roots for cross-project writes.

The existing board generator produces Markdown and the frontmatter parser
does not define the whole ProjectState; parsing the agreed state shape remains
an explicit adapter responsibility.

Treat project names, ideas and paths as arguments. Do not interpolate them
into shell commands. Test spaces, umlauts and shell-sensitive characters.
Project creation uses the hub's scaffold with noStart; the chosen projects
directory is the parent of the new slug directory. Preserve existing
destinations, including when project creation fails.

Project switching, session restart, window close and application shutdown
must follow a documented process-tree policy. A stopped session must not
leave children running or silently duplicate a previous launch.

## File state and approvals

Polling must tolerate a file being partially written or temporarily locked.
Keep the last complete valid state during retries and expose a persistent
failure. Include add, change, archive and deletion in state-diff tests.

Validate approval identifiers against the selected project's owner inbox.
Prevent duplicate answers and handle an approval moved to done/ between
display and submit. After a successful answer, show an answered/pending-agent
state until the receiving agent records the decision and archives the file.

## Renderer and Windows packaging

Freeze the renderer API contract before static-shell implementation. Provide
mock states for empty projects, partial loading, missing tools, malformed
files, permission prompts, one failed session and one pending recipient.

Define a supported minimum window size, keyboard navigation, visible focus,
Popover Escape/outside-click behavior and reduced motion. Compare the base
layout, open recipient popover and preview card against the reference frames
at 1, 8 and 16 seconds with one agreed window size.

Verify native PTY modules in the packaged app, not only in npm's tarball or
the development Electron process. Validate the full packaged resource paths
for HTML, fonts, icons, xterm and the native binary under ASAR.

Keep packaged-app smoke evidence separate from mock-renderer tests. Fresh
Windows acceptance requires the provider CLIs to be installed and already
authenticated; report missing authentication or an interactive approval as
an actionable state rather than calling it an application launch failure.

## Models and fonts

Use exact verified model identifiers and a supported effort per model.
Unsupported settings must produce an explanation; do not silently substitute
models or downgrade effort. Cached model metadata is evidence with a timestamp
and client version, not proof of a successful session with every model.

Inter is OFL-1.1. Preserve its license and provenance with local files. Record
the inherited Hub font-license exception consistently in this project's
configuration and credits before bundling the font.
