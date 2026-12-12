const fs = require('node:fs');
const path = require('node:path');

const defaultAppPath = path.resolve(__dirname, '../apps/ios/NotesApp.app');
const appPath =
	process.env.IOS_APP_PATH ||
	(fs.existsSync(defaultAppPath) ? defaultAppPath : undefined);

module.exports = {
	hostname: process.env.APPIUM_HOST || '127.0.0.1',
	port: Number(process.env.APPIUM_PORT || 4723),
	path: process.env.APPIUM_PATH || '/',
	capabilities: {
		platformName: 'iOS',
		'appium:automationName': 'XCUITest',
		'appium:deviceName': process.env.DEVICE_NAME || 'iPhone 16',
		...(process.env.PLATFORM_VERSION
			? { 'appium:platformVersion': process.env.PLATFORM_VERSION }
			: {}),
		...(process.env.UDID ? { 'appium:udid': process.env.UDID } : {}),
		...(appPath
			? { 'appium:app': appPath }
			: {
					'appium:bundleId':
						process.env.IOS_BUNDLE_ID || 'com.apple.mobilenotes',
				}),
		'appium:newCommandTimeout': 300,
	},
};
