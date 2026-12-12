import { ANDROID_NOTES_CONFIG, IOS_NOTES_CONFIG } from '../apps';
import type { ExecutionProvider, Platform, ProviderOptions } from '../types';

/**
 * AWS Device Farm runs an Appium server locally on the device host
 * and injects DEVICEFARM_* environment variables into the custom test spec.
 */
export class AwsDeviceFarmExecutionProvider implements ExecutionProvider {
	public readonly name = 'aws-device-farm' as const;

	buildOptions(
		platform: Platform,
		env: NodeJS.ProcessEnv = process.env,
	): ProviderOptions {
		const capabilities: Record<string, unknown> = {
			platformName: platform === 'ios' ? 'iOS' : 'Android',
			'appium:automationName': platform === 'ios' ? 'XCUITest' : 'UiAutomator2',
			'appium:deviceName':
				env.DEVICEFARM_DEVICE_NAME ||
				env.DEVICE_NAME ||
				(platform === 'ios' ? 'iPhone' : 'Android'),
			'appium:newCommandTimeout': 300,
		};

		const osVersion = env.DEVICEFARM_DEVICE_OS_VERSION || env.PLATFORM_VERSION;
		if (osVersion) {
			capabilities['appium:platformVersion'] = osVersion;
		}

		const udid = env.DEVICEFARM_DEVICE_UDID || env.UDID;
		if (udid) {
			capabilities['appium:udid'] = udid;
		}

		const appPath =
			env.DEVICEFARM_APP_PATH ||
			(platform === 'ios' ? env.IOS_APP_PATH : env.ANDROID_APP_PATH);
		if (appPath) {
			capabilities['appium:app'] = appPath;
		} else if (platform === 'ios') {
			capabilities['appium:bundleId'] =
				env.IOS_BUNDLE_ID || IOS_NOTES_CONFIG.defaultBundleId;
		}

		if (platform === 'android') {
			capabilities['appium:appPackage'] =
				env.ANDROID_APP_PACKAGE || ANDROID_NOTES_CONFIG.defaultPackageName;
			capabilities['appium:appActivity'] =
				env.ANDROID_APP_ACTIVITY || ANDROID_NOTES_CONFIG.defaultActivity;
			capabilities['appium:autoGrantPermissions'] = true;
		}

		return {
			hostname: env.APPIUM_HOST || '127.0.0.1',
			port: Number(env.APPIUM_PORT || 4723),
			path: env.APPIUM_PATH || '/',
			logLevel: 'warn',
			connectionRetryTimeout: 180_000,
			connectionRetryCount: 3,
			capabilities,
		};
	}
}
