# Set up your coding agent for Syntyr

Do this once per project. Your agent can then find Syntyr blocks by name, copy the HTML and CSS into your project, and adapt them.

You need Node.js. The setup uses the third-party [shadcn CLI](https://ui.shadcn.com/docs/cli) as a downloader. Your app does not need React, Tailwind or shadcn components, and Syntyr adds no runtime JavaScript.

The registry serves the **unreleased 0.3.0-alpha.5 source candidate**. Do not mix its files with the published 0.3.0-alpha.4 CSS.

## 1. Add the Syntyr registry

Run this in a folder that has a `package.json` or `components.json`:

```sh
npx shadcn@latest registry add @syntyr=https://syntyr-css.pages.dev/registry/r/{name}.json
```

Check that it works:

```sh
npx shadcn@latest search @syntyr -q pricing
```

## 2. Connect your agent

```sh
npx shadcn@latest mcp init --client claude
```

For another agent, replace `claude` with `cursor`, `vscode` or `opencode`. This command writes the agent's MCP configuration and adds `shadcn` to your development dependencies. Restart the agent afterwards.

For Codex, add this to `~/.codex/config.toml` yourself, then restart Codex:

```toml
[mcp_servers.shadcn]
command = "npx"
args = ["shadcn@latest", "mcp"]
```

## 3. Ask for a block by name

> Add the Syntyr pricing-trio block to our pricing page. Use our real plans.

The agent copies files into a `syntyr/` folder: HTML in `syntyr/blocks/`, stylesheets in `syntyr/css/`, and the MIT license. Nothing else in your project changes until the agent uses them.

## Without any setup

Every [component](catalog.html) and [block](blocks.html) has its own page with a preview, an install step and a **Copy prompt** button. Choose **Install and prompt** on a card, then paste the prompt into your agent. The prompt lists the files an install writes and tells the agent to wait for your approval first.

One block also installs without the registry, even in an empty folder:

```sh
npx shadcn@latest add https://syntyr-css.pages.dev/registry/r/pricing-trio.json
```

## What agents can read

- **Text guides.** Add `guide.md` to the end of any component or block page address for the install step, the full HTML and related pieces in Markdown.
- **[Asset index](../metadata/public-asset-index.v1.json).** Every public piece with its page and guide addresses.
- **[llms.txt](../llms.txt).** The documentation index.

## What to know first

- The registry has all blocks and the stylesheets. Components are short HTML examples, so their pages give you the stylesheet step and the HTML to paste.
- Syntyr is styling only. Data, validation, permissions and saving stay in your app.
- To pin the published release or work offline, use the [agent integration guide](agent-integration.md#offline-first-run-agent-setup-source-checkout).
