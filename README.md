# Cloud Run MCP Tutor

An AI-powered interactive tutor for Google Cloud Run, implemented as a [Model Context Protocol (MCP)](https://modelcontextprotocol.io/) server.

📘 **[Read the Documentation](https://jasondavenport.github.io/cloud-run-tutor/)**

This project enables AI agents (like Claude or Gemini) to guide students through a structured Cloud Run curriculum, verifying their progress in real-time by executing `gcloud` commands against their actual Google Cloud projects.

## 🚀 Features

*   **Structured Curriculum**: A 5-phase learning path defined in `resources/curriculum.md`, covering:
    *   **Foundation**: Setup, First Deployment (Console & CLI).
    *   **Rapid Deployment**: "No-build" source deployments for fast iteration.
    *   **Configuration**: Env vars, concurrency, and scaling.
    *   *(Planned)* Traffic Management & Advanced Integration.
*   **Real-Time Validation**: The tutor doesn't just explain concepts; it **verifies** them. It runs `gcloud` commands to confirm that resources (Services, Revisions) exist and are configured correctly before letting the student proceed.
*   **State Persistence**: Tracks user progress (Phase, Module, Step) across sessions in `~/.cloud-run-tutor/state.json`.
*   **Agent Persona**: Includes system instructions (`GEMINI.md`) to ensure the AI acts as an expert mentor, prioritizing active recall and constructive feedback.

## 🛠️ Usage

### Prerequisites
*   Node.js v24.13.0+
*   `gcloud` CLI installed and authenticated.

### Installation & Build

1.  Clone the repository.
2.  Install dependencies and build:
    ```bash
    npm install
    npm run build
    ```

### Configuration (Claude Desktop / MCP Client)

Add the server to your MCP configuration file:

```json
{
  "mcpServers": {
    "cloud-run-tutor": {
      "command": "node",
      "args": ["/absolute/path/to/cloud-run-tutor/dist/index.js"]
    }
  }
}
```

### Start Learning

Once connected, ask your AI agent:
> "I want to learn Cloud Run. What is the first step?"

The agent will use the `get_curriculum` and `get_current_status` tools to guide you.

## 📂 Project Structure

*   `src/index.ts`: Main MCP server entry point.
*   `src/curriculum.ts`: Parser for the markdown-based curriculum.
*   `src/validator.ts`: Logic to execute `gcloud` verification commands.
*   `src/executor.ts`: Helper to run safe commands on behalf of the user.
*   `resources/curriculum.md`: The single source of truth for the learning content.
*   `GEMINI.md`: System instructions for the AI agent persona.
