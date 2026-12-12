const fs = require('node:fs');
const path = require('node:path');

const defaultApkPath = path.resolve(__dirname, '../apps/android/fossify-notes.apk');
const apkPath =
	process.env.ANDROID_APP_PATH ||
	(fs.existsSync(defaultApkPath) ? defaultApkPath : undefined);

module.exports = {
	hostname: process.env.APPIUM_HOST || '127.0.0.1',
	port: Number(process.env.APPIUM_PORT || 4723),
	path: process.env.APPIUM_PATH || '/',
	capabilities: {
		platformName: 'Android',
		'appium:automationName': 'UiAutomator2',
		'appium:deviceName': process.env.DEVICE_NAME || 'Android Emulator',
		...(process.env.PLATFORM_VERSION
			? { 'appium:platformVersion': process.env.PLATFORM_VERSION }
			: {}),
		...(apkPath ? { 'appium:app': apkPath } : {}),
		'appium:appPackage': process.env.ANDROID_APP_PACKAGE || 'org.fossify.notes',
		'appium:appActivity':
			process.env.ANDROID_APP_ACTIVITY ||
			'org.fossify.notes.activities.MainActivity',
		'appium:appWaitActivity': '*',
		'appium:autoGrantPermissions': true,
		'appium:newCommandTimeout': 300,
	},
};
