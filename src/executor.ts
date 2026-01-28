import { execa } from 'execa';

export class Executor {
    private allowedPrefixes = [
        'gcloud ',
        'echo ',
        'mkdir ',
        'touch ',
        'ls ',
        'cat ',
        'pwd'
    ];

    async execute(command: string): Promise<{ success: boolean; output: string }> {
        const trimmed = command.trim();

        // Safety Check
        const isAllowed = this.allowedPrefixes.some(prefix => trimmed.startsWith(prefix));
        if (!isAllowed) {
            return {
                success: false,
                output: "Error: Command not allowed. This tutor only supports basic gcloud and file operations."
            };
        }

        // Additional check for dangerous characters if needed, but for now trusting the prefix + user intent (it's their machine)
        // However, blocks chained commands that might hide an illegal command e.g. "echo hi; rm -rf /"
        if (trimmed.includes(';') || trimmed.includes('&&') || trimmed.includes('|')) {
            return {
                success: false,
                output: "Error: Chained or piped commands are not supported for safety. Please run commands one by one."
            }
        }

        try {
            const { stdout, stderr } = await execa(trimmed, { shell: true });
            return { success: true, output: stdout || stderr };
        } catch (error: any) {
            return { success: false, output: error.message };
        }
    }
}
