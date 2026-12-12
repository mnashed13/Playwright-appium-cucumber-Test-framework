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
		...(process.env.IOS_APP_PATH
			? { 'appium:app': process.env.IOS_APP_PATH }
			: {
					'appium:bundleId':
						process.env.IOS_BUNDLE_ID || 'com.apple.mobilenotes',
				}),
		'appium:newCommandTimeout': 300,
	},
};
