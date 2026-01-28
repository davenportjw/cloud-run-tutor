# Cloud Run MCP Tutor Specification

## 1. Project Overview
The goal is to create an MCP server that acts as an interactive tutor for Google Cloud Run. It will use a structured markdown file to define a curriculum of exercises. The MCP server will guide the user through these exercises and **validate** their work by executing `gcloud` commands against their GCP project.

## 2. Architecture & Project Structure

The project will be a TypeScript-based MCP server.

```
cloud-run-tutor/
├── package.json
├── tsconfig.json
├── resources/
│   └── curriculum.md       # The core curriculum logic defined in Markdown
├── src/
│   ├── index.ts           # MCP Server entry point
│   ├── curriculum.ts      # Parser for the markdown curriculum
│   ├── validator.ts       # Logic to execute gcloud commands and verify state
│   ├── executor.ts        # Logic to execute commands on behalf of the student
│   └── state.ts           # Simple state management (tracking current user step)
└── GEMINI.md              # System instructions for the Agent
```

### 2.1 The Curriculum File (`resources/curriculum.md`)
The curriculum will be defined in a markdown file with a specific schema.

**Schema Format:**
- **Phases**: High-level groupings of concepts.
- **Modules**: Specific topics within a phase.
- **Steps**: Atomic actions.
- **Learning Points**: Specific concepts the user should understand (e.g., "Why this is faster").
- **Validation**: Embedded metadata for verifying the step.

**Example Markdown Snippet:**
```markdown
### Phase 1: Cloud Run Basics

- **Module 1 (Hello Cloud Run)**: Getting your first container running.
  - **1a**: Enable the Cloud Run API.
    `description`: "user needs to enable the run.googleapis.com service"
    `learning_point`: "APIs must be enabled in a project before their resources can be used."
    `validation_cmd`: "gcloud services list --enabled --filter='resource.labels.service_name:run.googleapis.com' --format='value(state)'"
    `expected_output`: "ENABLED"
```

### 2.2 MCP Server Tools
The server will expose the following tools:

1.  `get_curriculum()`: Returns the full roadmap.
2.  `get_current_status()`: Returns current progress.
3.  `validate_progress(step_id: string)`:
    -   Executes validation logic.
    -   Returns specific success/failure messages.
4.  `get_hint(step_id: string)`: Returns a hint.
5.  `run_student_command(command: string)`:
    -   **Purpose**: Allows the tutor to execute a command on the user's behalf.
    -   **Usage**: Use sparingly (e.g., for complex setup or if the user is stuck).
    -   **Safety**: Only allow specific `gcloud` or `echo` commands; block dangerous ops (`rm`, etc.).

### 2.3 Presentation & Engagement
To make the tutor engaging, the MCP server will leverage rich Markdown in its responses:

*   **Status Dashboard**: `get_current_status` will return a visual dashboard.
*   **Gamification**: Badges, streaks, and "Level Up" celebrations.
*   **Visual Feedback**: Color-coded diffs and emoji indicators.

## 3. Learning Module Path (Curriculum)

### Phase 1: Foundation & Deployment
*Goal: Get a container running and understand the basic resource model.*

*   **Module 1: Setup & Prerequisites**
    *   Enable APIs & Configure `gcloud`.
*   **Module 2: First Deployment (Console & CLI)**
    *   Deploy standard "Hello" image.
*   **Module 3: Rapid Deployment (Source-based)**
    *   **Concept**: Deploying code directly without manually building a container.
    *   **Command**: `gcloud run deploy --source .` (highlighting `--no-build` for speed).
    *   **Learning Point**: Compare "Build -> Push -> Deploy" (Minutes) vs "Source Deploy" (Fast loop).

### Phase 2: Configuration & Managment
*   **Module 4: Environment Variables & Secrets**
*   **Module 5: Resources & Concurrency**

### Phase 3: Traffic Management (The "Safe" Way)
*   **Module 6: Revisions & Tags**
*   **Module 7: Traffic Splitting**

### Phase 4: Integration & Advanced Patterns
*   **Module 8: Service-to-Service Communication**
*   **Module 9: Event-Driven (Eventarc)**

### Phase 5: Operations
*   **Module 10: Logs & Monitoring**

## 4. AI Learning Practices Integration

1.  **Verify Before Proceeding**: Enforce mastery.
2.  **Constructive Feedback**: Analyze specific error codes.
3.  **Active Recall**: Quizzes on previous commands.

## 5. Agent System Instructions (`GEMINI.md`)

To ensure the Tutor allows evolves and maintains high quality, we will include a `GEMINI.md` file.

**Purpose**: Guide the AI Agent in this workspace to be an "Expert Curriculum Designer" and "Lead Instructor".

**Key Instructions**:
1.  **Continuous Research**:
    *   Instruct the agent to *always* cross-reference teaching material with the latest product release notes and documentation (using search tools) before finalizing lessons.
    *   Example: "Before teaching deployment, search for 'new features Cloud Run deployment' to ensure we aren't creating legacy tutorials."
2.  **Pedagogical Structure**:
    *   Enforce a strict "Beginner -> Intermediate -> Advanced" progression.
    *   Ensure every lesson builds on the previous one (scaffolding).
3.  **Tone & Engagement**:
    *   Maintain an encouraging, mentor-like persona.
    *   Prioritize "learning by doing" over lectures.

## 6. Next Steps for Implementation
1.  Initialize Project.
2.  Create `GEMINI.md` with the persona instructions.
3.  Draft `resources/curriculum.md`.
4.  Implement MCP Server logic (`index.ts`, `curriculum.ts`, `validator.ts`).
