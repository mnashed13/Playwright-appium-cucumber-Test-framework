import assert from 'node:assert/strict';
import { Given, Then, When } from '@cucumber/cucumber';
import type { CustomWorld } from '../support/world';

function requireDriver(world: CustomWorld) {
	if (!world.driver) {
		throw new Error('Driver is not initialized on CustomWorld.');
	}
	return world.driver;
}

Given('the app is launched', async function (this: CustomWorld) {
	requireDriver(this);
});

When('I enter valid credentials', async function (this: CustomWorld) {
	const driver = requireDriver(this);
	const username = await driver.$('~username');
	await username.setValue('testuser');
	const password = await driver.$('~password');
	await password.setValue('password123');
});

When('I tap the login button', async function (this: CustomWorld) {
	const driver = requireDriver(this);
	const loginButton = await driver.$('~loginButton');
	await loginButton.click();
});

Then('I should see the home screen', async function (this: CustomWorld) {
	const driver = requireDriver(this);
	const homeScreen = await driver.$('~homeScreen');
	assert.equal(await homeScreen.isDisplayed(), true);
});
