#!/usr/bin/env node
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema, } from '@modelcontextprotocol/sdk/types.js';
import path from 'path';
import { fileURLToPath } from 'url';
import { CurriculumParser } from './curriculum.js';
import { GcloudValidator } from './validator.js';
import { StateManager } from './state.js';
import { Executor } from './executor.js';
// Setup paths
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// resources is at ../resources relative to built dist/index.js
const CURRICULUM_PATH = path.join(__dirname, '..', 'resources', 'curriculum.md');
class CloudRunTutorServer {
    server;
    parser;
    validator;
    stateManager;
    executor;
    constructor() {
        this.server = new Server({
            name: 'cloud-run-tutor',
            version: '1.0.0',
        }, {
            capabilities: {
                tools: {},
            },
        });
        this.parser = new CurriculumParser(CURRICULUM_PATH);
        this.validator = new GcloudValidator();
        this.stateManager = new StateManager();
        this.executor = new Executor();
        this.setupHandlers();
        // Error handling
        this.server.onerror = (error) => console.error('[MCP Error]', error);
    }
    setupHandlers() {
        this.server.setRequestHandler(ListToolsRequestSchema, async () => ({
            tools: [
                {
                    name: 'get_curriculum',
                    description: 'Get the full Cloud Run learning curriculum.',
                    inputSchema: { type: 'object', properties: {} },
                },
                {
                    name: 'get_current_status',
                    description: 'Get the user\'s current progress and dashboard.',
                    inputSchema: { type: 'object', properties: {} },
                },
                {
                    name: 'validate_progress',
                    description: 'Validate the user\'s work for the current step.',
                    inputSchema: {
                        type: 'object',
                        properties: {
                            step_id: { type: 'string', description: 'The step ID to validate (e.g. "1a")' }
                        },
                        required: ['step_id'],
                    },
                },
                {
                    name: 'run_student_command',
                    description: 'Execute a command on the user\'s behalf (e.g. gcloud).',
                    inputSchema: {
                        type: 'object',
                        properties: {
                            command: { type: 'string', description: 'The command to execute' }
                        },
                        required: ['command'],
                    },
                },
                {
                    name: 'get_hint',
                    description: 'Get a hint for the current step.',
                    inputSchema: {
                        type: 'object',
                        properties: {
                            step_id: { type: 'string', description: 'The step ID' }
                        },
                        required: ['step_id']
                    }
                }
            ],
        }));
        this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
            switch (request.params.name) {
                case 'get_curriculum':
                    const phases = await this.parser.parse();
                    return {
                        content: [{ type: 'text', text: JSON.stringify(phases, null, 2) }],
                    };
                case 'get_current_status': {
                    const state = await this.stateManager.getState();
                    const phases = await this.parser.parse();
                    // Simple Dashboard Generation
                    let dashboard = "## 🎓 Cloud Run Tutor - Dashboard\n\n";
                    for (const phase of phases) {
                        const totalModules = phase.modules.length;
                        let completedModules = 0;
                        // Very rough progress calc
                        if (phase.id < state.currentPhaseId)
                            completedModules = totalModules;
                        else if (phase.id === state.currentPhaseId)
                            completedModules = state.currentModuleId - 1;
                        const percent = Math.round((completedModules / totalModules) * 100);
                        const bar = "✅".repeat(completedModules) + "⬜️".repeat(totalModules - completedModules);
                        dashboard += `**Phase ${phase.id}: ${phase.title}**\n`;
                        dashboard += `${bar} ${percent}%\n\n`;
                    }
                    dashboard += `**Current Position**: Phase ${state.currentPhaseId}, Module ${state.currentModuleId}, Step ${state.currentStepId || 'Start'}\n`;
                    return {
                        content: [{ type: 'text', text: dashboard }],
                    };
                }
                case 'validate_progress': {
                    const { step_id } = request.params.arguments;
                    const phases = await this.parser.parse();
                    // Find step
                    let targetStep = null;
                    for (const p of phases) {
                        for (const m of p.modules) {
                            const s = m.steps.find(s => s.id === step_id);
                            if (s) {
                                targetStep = s;
                                break;
                            }
                        }
                        if (targetStep)
                            break;
                    }
                    if (!targetStep) {
                        return { isError: true, content: [{ type: 'text', text: `Step ${step_id} not found.` }] };
                    }
                    const result = await this.validator.validate(targetStep);
                    if (result.success) {
                        await this.stateManager.markStepComplete(step_id);
                        // Logic to advance state (Phase/Module) could go here or be manual via next tool calls
                        return { content: [{ type: 'text', text: `✅ Validation Passed! Step ${step_id} complete.` }] };
                    }
                    else {
                        return { content: [{ type: 'text', text: `❌ Validation Failed: ${result.message}` }] };
                    }
                }
                case 'run_student_command': {
                    const { command } = request.params.arguments;
                    const result = await this.executor.execute(command);
                    if (result.success) {
                        return { content: [{ type: 'text', text: result.output }] };
                    }
                    else {
                        return { isError: true, content: [{ type: 'text', text: result.output }] };
                    }
                }
                case 'get_hint': {
                    const { step_id } = request.params.arguments;
                    // Retrieve step and return description + validationCmd as hint
                    const phases = await this.parser.parse();
                    let targetStep = null;
                    for (const p of phases) {
                        for (const m of p.modules) {
                            const s = m.steps.find(s => s.id === step_id);
                            if (s) {
                                targetStep = s;
                                break;
                            }
                        }
                        if (targetStep)
                            break;
                    }
                    if (!targetStep)
                        return { isError: true, content: [{ type: 'text', text: 'Step not found' }] };
                    return {
                        content: [{
                                type: 'text',
                                text: `Hint for ${step_id}:\n${targetStep.description}\nTry running:\n\`${targetStep.validationCmd || 'No command needed'}\``
                            }]
                    };
                }
                default:
                    throw new Error('Unknown tool');
            }
        });
    }
    async run() {
        const transport = new StdioServerTransport();
        await this.server.connect(transport);
        console.error('Cloud Run Tutor MCP Server running on stdio');
    }
}
const server = new CloudRunTutorServer();
server.run().catch(console.error);
