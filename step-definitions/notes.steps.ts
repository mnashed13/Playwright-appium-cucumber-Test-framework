import assert from 'node:assert/strict';
import { Given, Then, When } from '@cucumber/cucumber';
import type { CustomWorld } from '../support/world';

Given('the Notes app is launched and ready', async function (this: CustomWorld) {
	const notesPage = this.getNotesPage();
	await notesPage.waitForAppReady();
});

When(
	'I create a note titled {string} with body {string}',
	async function (this: CustomWorld, title: string, body: string) {
		const notesPage = this.getNotesPage();
		await notesPage.createNote(title, body);
	},
);

Then(
	'the note {string} should be present in the notes list',
	async function (this: CustomWorld, title: string) {
		const notesPage = this.getNotesPage();
		const isPresent = await notesPage.isNotePresent(title);
		assert.equal(isPresent, true, `Expected note "${title}" to be present.`);
	},
);

When(
	'I open the note titled {string}',
	async function (this: CustomWorld, title: string) {
		const notesPage = this.getNotesPage();
		await notesPage.openNoteByTitle(title);
	},
);

Then(
	'the note content should include {string}',
	async function (this: CustomWorld, expectedText: string) {
		const notesPage = this.getNotesPage();
		const content = await notesPage.getCurrentNoteContent();
		assert.ok(
			content.includes(expectedText),
			`Expected note content "${content}" to include "${expectedText}".`,
		);
	},
);

When(
	'I delete the note titled {string}',
	async function (this: CustomWorld, title: string) {
		const notesPage = this.getNotesPage();
		await notesPage.deleteNoteByTitle(title);
	},
);

Then(
	'the note {string} should not be present in the notes list',
	async function (this: CustomWorld, title: string) {
		const notesPage = this.getNotesPage();
		const isPresent = await notesPage.isNotePresent(title);
		assert.equal(
			isPresent,
			false,
			`Expected note "${title}" not to be present after deletion.`,
		);
	},
);
