import fs from 'fs/promises';
import path from 'path';

export interface Step {
    id: string; // e.g., "1a"
    description: string;
    learningPoint?: string;
    validationCmd?: string;
    expectedOutput?: string;
    validationCheck?: string;
}

export interface Module {
    id: number;
    title: string;
    description: string;
    steps: Step[];
}

export interface Phase {
    id: number;
    title: string;
    goal: string;
    modules: Module[];
}

export class CurriculumParser {
    private filePath: string;

    constructor(filePath: string) {
        this.filePath = filePath;
    }

    async parse(): Promise<Phase[]> {
        const content = await fs.readFile(this.filePath, 'utf-8');
        const lines = content.split('\n');
        const phases: Phase[] = [];

        let currentPhase: Phase | null = null;
        let currentModule: Module | null = null;
        let currentStep: Step | null = null;

        for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed) continue;

            // Phase Header: ### Phase 1: Title
            const phaseMatch = line.match(/^### Phase (\d+): (.+)/);
            if (phaseMatch) {
                currentPhase = {
                    id: parseInt(phaseMatch[1]),
                    title: phaseMatch[2].trim(),
                    goal: '',
                    modules: []
                };
                phases.push(currentPhase);
                currentModule = null; // Reset module
                continue;
            }

            // Goal: *Goal: ...*
            if (currentPhase && line.match(/^\*Goal:/)) {
                currentPhase.goal = line.replace(/^\*Goal:/, '').replace(/\*$/, '').trim();
                continue;
            }

            // Module: - **Module 1 (Title)**: Description
            const moduleMatch = line.match(/^- \*\*Module (\d+) \((.+)\)\*\*: (.+)/);
            if (moduleMatch && currentPhase) {
                currentModule = {
                    id: parseInt(moduleMatch[1]),
                    title: moduleMatch[2].trim(),
                    description: moduleMatch[3].trim(),
                    steps: []
                };
                currentPhase.modules.push(currentModule);
                currentStep = null; // Reset step
                continue;
            }

            // Step: - **1a**: Description (or just - **1a**)
            // Sometimes just "- **1a**" or with colon.
            const stepMatch = line.match(/^\s+- \*\*(\d+[a-z])\*\*(?:: (.+))?/);
            if (stepMatch && currentModule) {
                currentStep = {
                    id: stepMatch[1],
                    description: stepMatch[2] ? stepMatch[2].trim() : '',
                    // Other fields populated by parsing subsequent indented lines
                };
                currentModule.steps.push(currentStep);
                continue;
            }

            // Metadata fields for steps: indented `key`: "value"
            if (currentStep) {
                const metadataMatch = line.match(/^\s+`([^`]+)`: "([^"]+)"/);
                if (metadataMatch) {
                    const key = metadataMatch[1];
                    const value = metadataMatch[2];

                    switch (key) {
                        case 'description': currentStep.description = value; break;
                        case 'learning_point': currentStep.learningPoint = value; break;
                        case 'validation_cmd': currentStep.validationCmd = value; break;
                        case 'expected_output': currentStep.expectedOutput = value; break;
                        case 'validation_check': currentStep.validationCheck = value; break;
                    }
                }
            }
        }

        return phases;
    }
}
