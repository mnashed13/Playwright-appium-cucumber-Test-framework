import { AwsDeviceFarmExecutionProvider } from './providers/aws-device-farm.provider';
import { BrowserStackExecutionProvider } from './providers/browserstack.provider';
import { LocalExecutionProvider } from './providers/local.provider';
import { SauceLabsExecutionProvider } from './providers/saucelabs.provider';
import type {
	ExecutionProvider,
	ExecutionTarget,
	Platform,
	ProviderOptions,
} from './types';

export function getPlatform(env: NodeJS.ProcessEnv = process.env): Platform {
	const raw = (env.PLATFORM || 'ios').trim().toLowerCase();
	if (raw === 'ios' || raw === 'android') {
		return raw;
	}
	throw new Error(
		`Unsupported PLATFORM "${env.PLATFORM}". Expected "ios" or "android".`,
	);
}

export function getExecutionTarget(
	env: NodeJS.ProcessEnv = process.env,
): ExecutionTarget {
	const raw = (env.EXECUTION_TARGET || 'local').trim().toLowerCase();

	if (raw === 'firebase-test-lab' || raw === 'ftl') {
		throw new Error(
			'Firebase Test Lab does not support Appium (only native Android Instrumentation/Espresso and iOS XCTest) and is deprecated with shutdown scheduled for September 30, 2027 (replaced by Google Cloud Developer Device Platform). Use "ci", "browserstack", "saucelabs", or "aws-device-farm" instead. See docs/DEVICE_FARM_ARCHITECTURE.md.',
		);
	}

	switch (raw) {
		case 'local':
		case 'ci':
		case 'browserstack':
		case 'saucelabs':
		case 'aws-device-farm':
			return raw;
		default:
			throw new Error(
				`Unsupported EXECUTION_TARGET "${env.EXECUTION_TARGET}". Expected "local", "ci", "browserstack", "saucelabs", or "aws-device-farm".`,
			);
	}
}

export function getExecutionProvider(
	target: ExecutionTarget,
): ExecutionProvider {
	switch (target) {
		case 'local':
			return new LocalExecutionProvider('local');
		case 'ci':
			return new LocalExecutionProvider('ci');
		case 'browserstack':
			return new BrowserStackExecutionProvider();
		case 'saucelabs':
			return new SauceLabsExecutionProvider();
		case 'aws-device-farm':
			return new AwsDeviceFarmExecutionProvider();
	}
}

export function createDriverOptions(
	platform: Platform = getPlatform(),
	target: ExecutionTarget = getExecutionTarget(),
	env: NodeJS.ProcessEnv = process.env,
): ProviderOptions {
	const provider = getExecutionProvider(target);
	return provider.buildOptions(platform, env);
}
