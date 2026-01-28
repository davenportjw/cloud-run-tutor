import { execa } from 'execa';
export class GcloudValidator {
    async validate(step) {
        if (!step.validationCmd) {
            // Steps without validation are auto-completable or informational
            return { success: true };
        }
        try {
            const { stdout } = await execa(step.validationCmd, { shell: true });
            const output = stdout.trim();
            // Check 1: Exact Match
            if (step.expectedOutput) {
                if (output === step.expectedOutput) {
                    return { success: true };
                }
                else {
                    return {
                        success: false,
                        message: `Expected output "${step.expectedOutput}", but got "${output}".`
                    };
                }
            }
            // Check 2: Expression Check (Function-like)
            if (step.validationCheck) {
                if (this.evaluateCheck(step.validationCheck, output)) {
                    return { success: true };
                }
                else {
                    return {
                        success: false,
                        message: `Validation check '${step.validationCheck}' failed for output: "${output}".`
                    };
                }
            }
            // If just a command exists and it didn't throw, and no specific output check
            // We assume exit code 0 is success (execa throws on non-0 by default)
            return { success: true };
        }
        catch (error) {
            return {
                success: false,
                message: `Command failed: ${error.message}. Make sure you have generally configured gcloud correctly.`
            };
        }
    }
    evaluateCheck(check, output) {
        // Simple DSL for checks
        if (check.startsWith("starts_with('")) {
            const criteria = check.match(/starts_with\('(.+)'\)/)?.[1];
            return criteria ? output.startsWith(criteria) : false;
        }
        if (check.startsWith("contains('")) {
            const criteria = check.match(/contains\('(.+)'\)/)?.[1];
            return criteria ? output.includes(criteria) : false;
        }
        return false;
    }
}
