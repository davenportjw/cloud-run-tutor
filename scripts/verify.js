import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverPath = path.join(__dirname, '../dist/index.js');

console.log(`Starting server at ${serverPath}...`);

// Spawn the server process
const serverProcess = spawn('node', [serverPath], {
    stdio: ['pipe', 'pipe', 'inherit'] // pipe stdin/stdout, inherit stderr for logs
});

let buffer = '';

serverProcess.stdout.on('data', (data) => {
    const chunk = data.toString();
    buffer += chunk;

    // Try to parse JSON-RPC messages (newline delimited)
    const lines = buffer.split('\n');
    buffer = lines.pop() || ''; // Keep incomplete line

    for (const line of lines) {
        if (!line.trim()) continue;
        try {
            const msg = JSON.parse(line);
            console.log('Received:', JSON.stringify(msg, null, 2));

            // 1. If we receive an ID for our initialize request, send initialized notification
            if (msg.id === 0) {
                console.log('Sending initialized notification...');
                serverProcess.stdin.write(JSON.stringify({
                    jsonrpc: '2.0',
                    method: 'notifications/initialized'
                }) + '\n');

                // Then list tools
                console.log('Requesting tools...');
                serverProcess.stdin.write(JSON.stringify({
                    jsonrpc: '2.0',
                    id: 1,
                    method: 'tools/list'
                }) + '\n');
            }

            // 2. If we receive response for tools list
            if (msg.id === 1) {
                console.log('Tools listed successfully!');
                if (msg.result && msg.result.tools) {
                    console.log(`Found ${msg.result.tools.length} tools.`);
                    msg.result.tools.forEach((t) => console.log(`- ${t.name}`));
                }
                process.exit(0);
            }

        } catch (e) {
            console.error('Failed to parse line:', line);
        }
    }
});

// Send Initialize Request
const initRequest = {
    jsonrpc: '2.0',
    id: 0,
    method: 'initialize',
    params: {
        protocolVersion: '2024-11-05',
        capabilities: {},
        clientInfo: { name: 'verifier', version: '1.0' }
    }
};

console.log('Sending initialize request...');
serverProcess.stdin.write(JSON.stringify(initRequest) + '\n');

// Timeout
setTimeout(() => {
    console.error('Timeout waiting for response');
    process.exit(1);
}, 5000);
