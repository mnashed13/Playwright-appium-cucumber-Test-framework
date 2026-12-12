import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Browser } from 'webdriverio';
import { ANDROID_NOTES_CONFIG, IOS_NOTES_CONFIG } from '../config/apps';
import {
	createDriverOptions,
	getExecutionTarget,
	getPlatform,
} from '../config/provider.factory';
import { AndroidNotesPage } from '../pages/android-notes.page';
import { IosNotesPage } from '../pages/ios-notes.page';
import { createNotesPage } from '../pages/notes.page.factory';

describe('provider.factory', () => {
	it('parses valid platforms and rejects unsupported ones', () => {
		assert.equal(getPlatform({}), 'ios');
		assert.equal(getPlatform({ PLATFORM: 'iOS' }), 'ios');
		assert.equal(getPlatform({ PLATFORM: 'android' }), 'android');
		assert.throws(
			() => getPlatform({ PLATFORM: 'windows' }),
			/Unsupported PLATFORM/,
		);
	});

	it('parses valid execution targets and explains Firebase Test Lab incompatibility', () => {
		assert.equal(getExecutionTarget({}), 'local');
		assert.equal(getExecutionTarget({ EXECUTION_TARGET: 'CI' }), 'ci');
		assert.equal(
			getExecutionTarget({ EXECUTION_TARGET: 'browserstack' }),
			'browserstack',
		);
		assert.equal(
			getExecutionTarget({ EXECUTION_TARGET: 'saucelabs' }),
			'saucelabs',
		);
		assert.equal(
			getExecutionTarget({ EXECUTION_TARGET: 'aws-device-farm' }),
			'aws-device-farm',
		);
		assert.throws(
			() => getExecutionTarget({ EXECUTION_TARGET: 'firebase-test-lab' }),
			/Firebase Test Lab does not support Appium.*September 30, 2027/s,
		);
		assert.throws(
			() => getExecutionTarget({ EXECUTION_TARGET: 'ftl' }),
			/Firebase Test Lab does not support Appium/,
		);
	});

	it('builds W3C Appium 2 capabilities for local and CI iOS Notes runs', () => {
		const opts = createDriverOptions('ios', 'ci', {
			EXECUTION_TARGET: 'ci',
			DEVICE_NAME: 'iPhone 16',
			PLATFORM_VERSION: '18.5',
			UDID: '0000-1111',
			IOS_BUNDLE_ID: IOS_NOTES_CONFIG.defaultBundleId,
		});

		assert.equal(opts.hostname, '127.0.0.1');
		assert.equal(opts.port, 4723);
		assert.equal(opts.path, '/');
		assert.equal(opts.capabilities.platformName, 'iOS');
		assert.equal(opts.capabilities['appium:automationName'], 'XCUITest');
		assert.equal(
			opts.capabilities['appium:bundleId'],
			IOS_NOTES_CONFIG.defaultBundleId,
		);
		assert.equal(opts.capabilities['appium:udid'], '0000-1111');
		assert.equal(opts.capabilities['appium:platformVersion'], '18.5');
		assert.equal(opts.capabilities['appium:showXcodeLog'], true);

		const appOpts = createDriverOptions('ios', 'ci', {
			EXECUTION_TARGET: 'ci',
			IOS_APP_PATH: '/tmp/NotesApp.app',
		});
		assert.equal(appOpts.capabilities['appium:app'], '/tmp/NotesApp.app');
		assert.equal(appOpts.capabilities['appium:bundleId'], undefined);
	});

	it('builds W3C Appium 2 capabilities for Android Notes with custom APK override', () => {
		const opts = createDriverOptions('android', 'local', {
			ANDROID_APP_PATH: '/tmp/custom-notes.apk',
			PLATFORM_VERSION: '14',
		});

		assert.equal(opts.path, '/');
		assert.equal(opts.capabilities.platformName, 'Android');
		assert.equal(opts.capabilities['appium:automationName'], 'UiAutomator2');
		assert.equal(opts.capabilities['appium:app'], '/tmp/custom-notes.apk');
		assert.equal(
			opts.capabilities['appium:appPackage'],
			ANDROID_NOTES_CONFIG.defaultPackageName,
		);
		assert.equal(
			opts.capabilities['appium:appActivity'],
			ANDROID_NOTES_CONFIG.defaultActivity,
		);
		assert.equal(opts.capabilities['appium:autoGrantPermissions'], true);
	});

	it('validates BrowserStack credentials and builds bstack:options', () => {
		assert.throws(
			() => createDriverOptions('ios', 'browserstack', {}),
			/BROWSERSTACK_USERNAME and BROWSERSTACK_ACCESS_KEY/,
		);
		assert.throws(
			() =>
				createDriverOptions('android', 'browserstack', {
					BROWSERSTACK_USERNAME: 'u',
					BROWSERSTACK_ACCESS_KEY: 'k',
				}),
			/BROWSERSTACK_APP_ID/,
		);

		const opts = createDriverOptions('android', 'browserstack', {
			BROWSERSTACK_USERNAME: 'bs-user',
			BROWSERSTACK_ACCESS_KEY: 'bs-key',
			BROWSERSTACK_APP_ID: 'bs://12345',
			DEVICE_NAME: 'Google Pixel 8',
		});

		assert.equal(opts.protocol, 'https');
		assert.equal(opts.hostname, 'hub.browserstack.com');
		assert.equal(opts.port, 443);
		assert.equal(opts.path, '/wd/hub');
		assert.equal(opts.user, 'bs-user');
		assert.equal(opts.key, 'bs-key');
		assert.equal(opts.capabilities['appium:app'], 'bs://12345');
		assert.ok(opts.capabilities['bstack:options']);
	});

	it('validates Sauce Labs credentials and builds sauce:options', () => {
		assert.throws(
			() => createDriverOptions('ios', 'saucelabs', {}),
			/SAUCE_USERNAME and SAUCE_ACCESS_KEY/,
		);

		const opts = createDriverOptions('ios', 'saucelabs', {
			SAUCE_USERNAME: 'sauce-user',
			SAUCE_ACCESS_KEY: 'sauce-key',
			SAUCE_REGION: 'eu-central-1',
		});

		assert.equal(opts.hostname, 'ondemand.eu-central-1.saucelabs.com');
		assert.equal(
			opts.capabilities['appium:bundleId'],
			IOS_NOTES_CONFIG.defaultBundleId,
		);
		assert.ok(opts.capabilities['sauce:options']);
	});

	it('builds AWS Device Farm options from DEVICEFARM_* variables', () => {
		const opts = createDriverOptions('android', 'aws-device-farm', {
			DEVICEFARM_DEVICE_NAME: 'Pixel 7',
			DEVICEFARM_DEVICE_OS_VERSION: '13',
			DEVICEFARM_APP_PATH: '/tmp/df-notes.apk',
		});

		assert.equal(opts.hostname, '127.0.0.1');
		assert.equal(opts.capabilities['appium:deviceName'], 'Pixel 7');
		assert.equal(opts.capabilities['appium:platformVersion'], '13');
		assert.equal(opts.capabilities['appium:app'], '/tmp/df-notes.apk');
	});

	it('creates platform-specific NotesPage instances', () => {
		const mockDriver = {} as Browser;
		assert.ok(createNotesPage(mockDriver, 'ios') instanceof IosNotesPage);
		assert.ok(
			createNotesPage(mockDriver, 'android') instanceof AndroidNotesPage,
		);
	});
});
