const baseProfile = {
	requireModule: ['ts-node/register'],
	require: ['support/**/*.ts', 'step-definitions/**/*.ts'],
	paths: ['features/**/*.feature'],
	tags: '@notes',
	format: ['summary', 'progress', 'json:reports/cucumber_report.json'],
};

module.exports = {
	default: baseProfile,
	ci: {
		...baseProfile,
		retry: 1,
		format: ['summary', 'json:reports/cucumber_report.json'],
	},
};
