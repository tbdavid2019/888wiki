---
name: 888-suite-hub
description: Orchestrate workflows across the david888.com personal productivity suite (888wiki, 888keep, 888CloudSSH, 888tools) while preserving zero-knowledge isolation for 8882fa and 888PassWD.
---

# 888 Personal Productivity Suite Hub Skill

Use this skill when coordinating tasks across multiple `david888.com` tools.

## Suite Topology & Interfaces

| App | Domain | AI / Automation Interface | Security Boundary |
| :--- | :--- | :--- | :--- |
| **888wiki** | `https://wiki.david888.com` | Native MCP (`/mcp`), REST API, `#888handoff=` draft receiver | Primary knowledge hub |
| **888keep** | `https://keep.david888.com` | Scoped Bearer API (`/api/agent/v1/*`), WebMCP, `SKILL.md`, Promote-to-Wiki | Quick capture & family vault |
| **888CloudSSH** | `https://ssh.david888.com` | Server Memory (`work-logs` / `knowledge`), `#888snippet=` receiver, Ops Report → Wiki | Ops & runbook execution |
| **888tools** | `https://tool.david888.com` | 100% Client-Side, WebMCP, `llms.txt`, `?embed=1&origin=wiki` postMessage bridge | Stateless transformations |
| **888box** | `https://box.david888.com` | Attachment upload endpoint (`api.php?action=upload`), UI App Switcher | Shared attachment & file drop |
| **8882fa** | `https://2fa.david888.com` | UI App Switcher only | **Strict isolation — never expose TOTP seeds to LLMs** |
| **888PassWD** | `https://passwd.david888.com` | UI App Switcher only | **Strict isolation — zero-knowledge vault** |

## Standard Cross-Suite Workflows

1. **Knowledge Funnel (`888keep` → `888wiki`)**
   - Query recent `888keep` notes via `/api/agent/v1/notes` (e.g., filtered by `#tag`).
   - Synthesize structured Markdown and publish to `888wiki` via `/mcp` (`create_note` / `update_note`), or generate a `#888handoff=<base64url-json>` URL for interactive editing.
2. **Ops Runbook & Post-Mortem Loop (`888CloudSSH` ↔ `888wiki`)**
   - In `888wiki`, shell code blocks include an **SSH 片段** button sending `#888snippet=<base64url-json>` directly to `888CloudSSH`.
   - In `888CloudSSH`, use **📝 發布維運紀錄至 888wiki** in the `⊞ 888` menu to send terminal selections/logs to `888wiki` as an `#ops #ssh` draft.
3. **Inline Developer Utilities (`888tools` ↔ `888wiki`)**
   - Open the **🛠️ 888tools 側邊工具抽屜** inside `888wiki` (`⊞ 888` menu). Selected editor text is forwarded via `postMessage` (`888tools:input`) and results return via `888tools:result`.

## Handoff Payload Contract (`#888handoff=`)

```json
{
  "source": "888keep | 888CloudSSH | 888tools",
  "title": "Optional note title",
  "content": "Markdown body",
  "tags": ["optional", "tags"],
  "format": "md"
}
```

Encode UTF-8 JSON as URL-safe Base64 (no padding) in the URL fragment (`#888handoff=...`). Fragments are never sent to servers and are immediately cleared via `history.replaceState`.
