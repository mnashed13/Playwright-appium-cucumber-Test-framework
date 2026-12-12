import { ANDROID_NOTES_CONFIG, IOS_NOTES_CONFIG } from '../apps';
import type { ExecutionProvider, Platform, ProviderOptions } from '../types';

export class BrowserStackExecutionProvider implements ExecutionProvider {
	public readonly name = 'browserstack' as const;

	buildOptions(
		platform: Platform,
		env: NodeJS.ProcessEnv = process.env,
	): ProviderOptions {
		const user = env.BROWSERSTACK_USERNAME?.trim();
		const key = env.BROWSERSTACK_ACCESS_KEY?.trim();
		if (!user || !key) {
			throw new Error(
				'BrowserStack execution requires BROWSERSTACK_USERNAME and BROWSERSTACK_ACCESS_KEY environment variables.',
			);
		}

		const appId = env.BROWSERSTACK_APP_ID?.trim();
		if (platform === 'android' && !appId) {
			throw new Error(
				'BrowserStack Android execution requires BROWSERSTACK_APP_ID (bs://...) pointing to the uploaded Notes APK.',
			);
		}

		const capabilities: Record<string, unknown> = {
			platformName: platform === 'ios' ? 'iOS' : 'Android',
			'appium:automationName': platform === 'ios' ? 'XCUITest' : 'UiAutomator2',
			'appium:deviceName':
				env.DEVICE_NAME ||
				(platform === 'ios' ? 'iPhone 15' : 'Google Pixel 8'),
			'appium:platformVersion':
				env.PLATFORM_VERSION || (platform === 'ios' ? '17' : '14.0'),
			'bstack:options': {
				projectName:
					env.BROWSERSTACK_PROJECT || 'Playwright-Appium-Notes-Tests',
				buildName:
					env.BROWSERSTACK_BUILD ||
					`notes-${platform}-${env.GITHUB_RUN_NUMBER || 'local'}`,
				sessionName: env.BROWSERSTACK_SESSION || `notes-${platform}`,
				appiumVersion: env.BROWSERSTACK_APPIUM_VERSION || '2.6.0',
				video: true,
				deviceLogs: true,
				networkLogs: true,
			},
		};

		if (appId) {
			capabilities['appium:app'] = appId;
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
			hostname: 'hub.browserstack.com',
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
