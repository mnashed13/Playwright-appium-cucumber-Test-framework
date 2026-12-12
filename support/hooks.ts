import { After, Before, setDefaultTimeout, Status } from '@cucumber/cucumber';
import type { CustomWorld } from './world';

setDefaultTimeout(240_000);

Before(async function (this: CustomWorld) {
	await this.initDriver();
});

After(async function (this: CustomWorld, scenario) {
	try {
		if (scenario.result?.status === Status.FAILED && this.driver) {
			try {
				const screenshotBase64 = await this.driver.takeScreenshot();
				this.attach(Buffer.from(screenshotBase64, 'base64'), 'image/png');
			} catch {
				// Ignore screenshot capture failures when session already terminated
			}
		}
	} finally {
		await this.cleanup();
	}
});
