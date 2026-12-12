const fs = require('node:fs');
const path = require('node:path');
const reporter = require('cucumber-html-reporter');

const reportsDir = path.resolve(__dirname, '../reports');
const jsonFile = path.join(reportsDir, 'cucumber_report.json');
const outputFile = path.join(reportsDir, 'cucumber_report.html');

if (!fs.existsSync(jsonFile)) {
	console.error(`Report input not found at ${jsonFile}. Run tests first.`);
	process.exit(1);
}

reporter.generate({
	theme: 'bootstrap',
	jsonFile,
	output: outputFile,
	reportSuiteAsScenarios: true,
	scenarioTimestamp: true,
	launchReport: false,
	metadata: {
		Platform: process.env.PLATFORM || 'ios',
		'Execution Target': process.env.EXECUTION_TARGET || 'local',
	},
});

console.log(`Generated HTML report at ${outputFile}`);
