# Cloud Run Tutor Website Specification

This specification outlines the creation of a static website for Cloud Run Tutor, hosted on GitHub Pages. The site will serve as an educational portal for users.

## Site Structure (`docs/`)

The website will be hosted in the `docs/` directory of the `main` branch.

### Pages

#### 1. Index (`docs/index.html`)
- **Content**:
    - **Hero Section**: "Cloud Run Tutor" title, tagline, and "Get Started" call to action.
    - **What is it?**: Brief explanation of the tool (AI-powered interactive tutor).
    - **Value Proposition**: Why use it? (Learn by doing, real-time verification, personalized mentoring).
    - **High-level Flow**: Diagram or steps showing how it works (Install -> Connect -> Learn).

#### 2. Prerequisites (`docs/prerequisites.html`)
- **Content**:
    - **Google Cloud Project**: How to create one.
    - **APIs**: Explanation of what a Google Cloud API is and how to enable the necessary ones (Cloud Run Admin API).
    - **gcloud CLI**: Link to installation instructions.
    - **Node.js**: Requirement for the specific version.

#### 3. MCP Guide (`docs/mcp.html`)
- **Content**:
    - **What is MCP?**: Simple explanation of the Model Context Protocol.
    - **How to use it**: Instructions for configuring it with Claude Desktop or other clients.
    - **Configuration Snippet**: Copy-pasteable JSON configuration.

#### 4. Getting Started / Lesson 1 (`docs/lesson-1.html`)
- **Content**:
    - **Objective**: Deploy your first container.
    - **Step-by-step**:
        1.  Open your AI client (e.g., Claude).
        2.  Prompt: "I want to start learning Cloud Run."
        3.  Follow the agent's guidance.
    - **Expected Outcome**: A running service URL.

### Styling & Scripts

#### Styles (`docs/styles.css`)
- **Aesthetic**:
    - Modern, clean aesthetic.
    - Google Cloud-inspired color palette (Blues, Whites, Grays).
    - Responsive layout.
    - Typography: Inter or Roboto.

#### Scripts (`docs/script.js`)
- **Functionality**:
    - Simple interactive elements (e.g., copying config to clipboard).
