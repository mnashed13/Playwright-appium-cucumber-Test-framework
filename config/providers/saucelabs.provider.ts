import { ANDROID_NOTES_CONFIG, IOS_NOTES_CONFIG } from '../apps';
import type { ExecutionProvider, Platform, ProviderOptions } from '../types';

export class SauceLabsExecutionProvider implements ExecutionProvider {
	public readonly name = 'saucelabs' as const;

	buildOptions(
		platform: Platform,
		env: NodeJS.ProcessEnv = process.env,
	): ProviderOptions {
		const user = env.SAUCE_USERNAME?.trim();
		const key = env.SAUCE_ACCESS_KEY?.trim();
		if (!user || !key) {
			throw new Error(
				'Sauce Labs execution requires SAUCE_USERNAME and SAUCE_ACCESS_KEY environment variables.',
			);
		}

		const region = env.SAUCE_REGION?.trim() || 'us-west-1';
		const appStorage = env.SAUCE_APP?.trim();
		if (platform === 'android' && !appStorage) {
			throw new Error(
				'Sauce Labs Android execution requires SAUCE_APP (storage:filename=... or storage:<id>) pointing to the uploaded Notes APK.',
			);
		}

		const sauceOptions: Record<string, unknown> = {
			appiumVersion: env.SAUCE_APPIUM_VERSION || '2.11.0',
			build:
				env.SAUCE_BUILD ||
				`notes-${platform}-${env.GITHUB_RUN_NUMBER || 'local'}`,
			name: env.SAUCE_SESSION || `notes-${platform}`,
		};
		if (env.SAUCE_TUNNEL_NAME) {
			sauceOptions.tunnelName = env.SAUCE_TUNNEL_NAME;
		}

		const capabilities: Record<string, unknown> = {
			platformName: platform === 'ios' ? 'iOS' : 'Android',
			'appium:automationName': platform === 'ios' ? 'XCUITest' : 'UiAutomator2',
			'appium:deviceName':
				env.DEVICE_NAME ||
				(platform === 'ios' ? 'iPhone 15 Simulator' : 'Android GoogleAPI Emulator'),
			'appium:platformVersion':
				env.PLATFORM_VERSION || (platform === 'ios' ? '17.0' : '14.0'),
			'sauce:options': sauceOptions,
		};

		if (appStorage) {
			capabilities['appium:app'] = appStorage;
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
			protocol: 'https',
			hostname: `ondemand.${region}.saucelabs.com`,
			port: 443,
			path: '/wd/hub',
			user,
			key,
			logLevel: 'warn',
			connectionRetryTimeout: 180_000,
			connectionRetryCount: 3,
			capabilities,
		};
	}
}
