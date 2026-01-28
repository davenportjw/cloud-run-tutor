import fs from 'fs/promises';
import path from 'path';
import os from 'os';
export class StateManager {
    configDir;
    stateFile;
    constructor() {
        this.configDir = path.join(os.homedir(), '.cloud-run-tutor');
        this.stateFile = path.join(this.configDir, 'state.json');
    }
    async getState() {
        try {
            const content = await fs.readFile(this.stateFile, 'utf-8');
            return JSON.parse(content);
        }
        catch {
            // Default state
            return {
                currentPhaseId: 1,
                currentModuleId: 1,
                currentStepId: null, // Starts at beginning of module
                completedSteps: []
            };
        }
    }
    async saveState(state) {
        await fs.mkdir(this.configDir, { recursive: true });
        await fs.writeFile(this.stateFile, JSON.stringify(state, null, 2));
    }
    async markStepComplete(stepId) {
        const state = await this.getState();
        if (!state.completedSteps.includes(stepId)) {
            state.completedSteps.push(stepId);
            await this.saveState(state);
        }
    }
    async setCurrentPosition(phaseId, moduleId, stepId) {
        const state = await this.getState();
        state.currentPhaseId = phaseId;
        state.currentModuleId = moduleId;
        state.currentStepId = stepId;
        await this.saveState(state);
    }
}
