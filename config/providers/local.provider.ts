import {
	ANDROID_NOTES_CONFIG,
	IOS_NOTES_CONFIG,
	resolveAndroidApkPath,
	resolveIosAppPath,
} from '../apps';
import type { ExecutionProvider, Platform, ProviderOptions } from '../types';

export class LocalExecutionProvider implements ExecutionProvider {
	public readonly name: 'local' | 'ci';

	constructor(target: 'local' | 'ci' = 'local') {
		this.name = target;
	}

	buildOptions(
		platform: Platform,
		env: NodeJS.ProcessEnv = process.env,
	): ProviderOptions {
		const isCi = this.name === 'ci' || env.EXECUTION_TARGET === 'ci';
		const hostname = env.APPIUM_HOST || '127.0.0.1';
		const port = Number(env.APPIUM_PORT || 4723);
		const path = env.APPIUM_PATH || '/';

		return {
			hostname,
			port,
			path,
			logLevel: 'warn',
			connectionRetryTimeout: 300_000,
			connectionRetryCount: 3,
			capabilities:
				platform === 'ios'
					? this.buildIosCapabilities(env, isCi)
					: this.buildAndroidCapabilities(env),
		};
	}

	private buildIosCapabilities(
		env: NodeJS.ProcessEnv,
		isCi: boolean,
	): Record<string, unknown> {
		const capabilities: Record<string, unknown> = {
			platformName: 'iOS',
			'appium:automationName': 'XCUITest',
			'appium:deviceName': env.DEVICE_NAME || 'iPhone 16',
			'appium:newCommandTimeout': 300,
			'appium:wdaLaunchTimeout': 240_000,
			'appium:wdaStartupRetries': 4,
			'appium:wdaStartupRetryInterval': 20_000,
			'appium:showXcodeLog': isCi,
		};

		if (env.WDA_DERIVED_DATA) {
			capabilities['appium:derivedDataPath'] = env.WDA_DERIVED_DATA;
		}
		if (env.USE_PREBUILT_WDA === 'true') {
			capabilities['appium:usePrebuiltWDA'] = true;
		}

		if (env.PLATFORM_VERSION) {
			capabilities['appium:platformVersion'] = env.PLATFORM_VERSION;
		}
		if (env.UDID) {
			capabilities['appium:udid'] = env.UDID;
		}
		if (env.IOS_APP_PATH) {
			capabilities['appium:app'] = env.IOS_APP_PATH;
		} else if (env.IOS_BUNDLE_ID) {
			capabilities['appium:bundleId'] = env.IOS_BUNDLE_ID;
		} else {
			const iosAppPath = resolveIosAppPath(env);
			if (iosAppPath) {
				capabilities['appium:app'] = iosAppPath;
				capabilities['appium:noReset'] = false;
			} else {
				capabilities['appium:bundleId'] = IOS_NOTES_CONFIG.defaultBundleId;
			}
		}

		return capabilities;
	}

	private buildAndroidCapabilities(
		env: NodeJS.ProcessEnv,
	): Record<string, unknown> {
		const capabilities: Record<string, unknown> = {
			platformName: 'Android',
			'appium:automationName': 'UiAutomator2',
			'appium:deviceName': env.DEVICE_NAME || 'Android Emulator',
			'appium:appPackage':
				env.ANDROID_APP_PACKAGE || ANDROID_NOTES_CONFIG.defaultPackageName,
			'appium:appActivity':
				env.ANDROID_APP_ACTIVITY || ANDROID_NOTES_CONFIG.defaultActivity,
			'appium:appWaitActivity': '*',
			'appium:autoGrantPermissions': true,
			'appium:noReset': false,
			'appium:newCommandTimeout': 300,
			'appium:uiautomator2ServerLaunchTimeout': 90_000,
			'appium:adbExecTimeout': 90_000,
		};

		if (env.PLATFORM_VERSION) {
			capabilities['appium:platformVersion'] = env.PLATFORM_VERSION;
		}
		if (env.UDID) {
			capabilities['appium:udid'] = env.UDID;
		}

		const apkPath = resolveAndroidApkPath(env);
		if (apkPath) {
			capabilities['appium:app'] = apkPath;
		}

		return capabilities;
	}
}
