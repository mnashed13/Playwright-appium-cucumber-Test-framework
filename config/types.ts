export type Platform = 'ios' | 'android';

export type ExecutionTarget =
	| 'local'
	| 'ci'
	| 'browserstack'
	| 'saucelabs'
	| 'aws-device-farm';

export interface ProviderOptions {
	protocol?: 'http' | 'https';
	hostname?: string;
	port?: number;
	path?: string;
	user?: string;
	key?: string;
	logLevel?: 'trace' | 'debug' | 'info' | 'warn' | 'error' | 'silent';
	connectionRetryTimeout?: number;
	connectionRetryCount?: number;
	capabilities: Record<string, unknown>;
}

export interface ExecutionProvider {
	readonly name: ExecutionTarget;
	buildOptions(platform: Platform, env: NodeJS.ProcessEnv): ProviderOptions;
}
