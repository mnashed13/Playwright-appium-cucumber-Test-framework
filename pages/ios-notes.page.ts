import type { Browser, ChainablePromiseElement } from 'webdriverio';
import type { NotesPage } from './notes.page.interface';

function escapePredicateValue(value: string): string {
	return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

export class IosNotesPage implements NotesPage {
	private readonly composeSelectors = [
		'~New Note',
		'~Compose',
		'-ios predicate string:type == "XCUIElementTypeButton" AND (name CONTAINS[c] "New Note" OR label CONTAINS[c] "New Note" OR name CONTAINS[c] "Compose" OR label CONTAINS[c] "Compose")',
	];

	private readonly backToNotesSelectors = [
		'~Notes',
		'-ios predicate string:type == "XCUIElementTypeButton" AND (name == "Notes" OR label == "Notes" OR name == "Back" OR label == "Back" OR name == "All iCloud" OR label == "All iCloud")',
	];

	private readonly editorSelector = '-ios class chain:**/XCUIElementTypeTextView';

	constructor(private readonly driver: Browser) {}

	async waitForAppReady(): Promise<void> {
		await this.clickIfVisible(
			[
				'~Continue',
				'-ios predicate string:type == "XCUIElementTypeButton" AND (name == "Continue" OR label == "Continue")',
			],
			4_000,
		);

		await this.clickIfVisible(
			[
				'~Allow',
				'~OK',
				'~Not Now',
				'-ios predicate string:type == "XCUIElementTypeButton" AND (name == "Allow" OR name == "OK" OR name == "Not Now")',
			],
			2_000,
		);

		// If Apple Notes opened on the Folders screen, enter the Notes folder.
		const composeAlreadyVisible = await this.isAnyDisplayed(
			this.composeSelectors,
			3_000,
		);
		if (!composeAlreadyVisible) {
			await this.clickIfVisible(
				[
					'-ios predicate string:(type == "XCUIElementTypeCell" OR type == "XCUIElementTypeStaticText") AND (name == "Notes" OR label == "Notes")',
					'~All iCloud',
				],
				5_000,
			);
		}

		await this.findFirstDisplayed(
			[
				...this.composeSelectors,
				'-ios predicate string:type == "XCUIElementTypeNavigationBar" AND (name == "Notes" OR label == "Notes" OR name == "All iCloud")',
			],
			20_000,
		);
	}

	async createNote(title: string, body: string): Promise<void> {
		await this.ensureNotesList();

		const composeButton = await this.findFirstDisplayed(
			this.composeSelectors,
			15_000,
		);
		await composeButton.click();

		const editor = await this.driver.$(this.editorSelector);
		await editor.waitForDisplayed({ timeout: 15_000 });
		await editor.click();
		await editor.setValue(`${title}\n${body}`);

		await this.clickIfVisible(
			[
				'~Done',
				'-ios predicate string:type == "XCUIElementTypeButton" AND (name == "Done" OR label == "Done")',
			],
			2_000,
		);

		await this.ensureNotesList();
	}

	async isNotePresent(title: string): Promise<boolean> {
		await this.ensureNotesList();
		const escaped = escapePredicateValue(title);
		const selector = `-ios predicate string:(type == "XCUIElementTypeStaticText" OR type == "XCUIElementTypeCell") AND (name CONTAINS[c] "${escaped}" OR label CONTAINS[c] "${escaped}" OR value CONTAINS[c] "${escaped}")`;
		try {
			const el = await this.driver.$(selector);
			await el.waitForDisplayed({ timeout: 5_000 });
			return true;
		} catch {
			return false;
		}
	}

	async openNoteByTitle(title: string): Promise<void> {
		await this.ensureNotesList();
		const escaped = escapePredicateValue(title);
		const noteElement = await this.findFirstDisplayed(
			[
				`-ios predicate string:type == "XCUIElementTypeStaticText" AND (name CONTAINS[c] "${escaped}" OR label CONTAINS[c] "${escaped}" OR value CONTAINS[c] "${escaped}")`,
				`-ios predicate string:type == "XCUIElementTypeCell" AND (name CONTAINS[c] "${escaped}" OR label CONTAINS[c] "${escaped}")`,
			],
			15_000,
		);
		await noteElement.click();

		const editor = await this.driver.$(this.editorSelector);
		await editor.waitForDisplayed({ timeout: 15_000 });
	}

	async getCurrentNoteContent(): Promise<string> {
		const editor = await this.driver.$(this.editorSelector);
		await editor.waitForDisplayed({ timeout: 15_000 });
		const value = await editor.getValue();
		if (typeof value === 'string' && value.length > 0) {
			return value;
		}
		return await editor.getText();
	}

	async deleteNoteByTitle(title: string): Promise<void> {
		await this.openNoteByTitle(title);

		const deletedDirect = await this.clickIfVisible(
			[
				'~Delete',
				'~Trash',
				'-ios predicate string:type == "XCUIElementTypeButton" AND (name == "Delete" OR label == "Delete" OR name == "Trash" OR label == "Trash")',
			],
			3_000,
		);

		if (!deletedDirect) {
			const moreBtn = await this.findFirstDisplayed(
				[
					'~More',
					'-ios predicate string:type == "XCUIElementTypeButton" AND (name == "More" OR label == "More")',
				],
				10_000,
			);
			await moreBtn.click();

			const deleteMenuOption = await this.findFirstDisplayed(
				[
					'-ios predicate string:(type == "XCUIElementTypeButton" OR type == "XCUIElementTypeCell") AND (name == "Delete" OR label == "Delete")',
					'~Delete',
				],
				10_000,
			);
			await deleteMenuOption.click();
		}

		await this.clickIfVisible(
			[
				'~Delete Note',
				'~Delete',
				'-ios predicate string:type == "XCUIElementTypeButton" AND (name == "Delete Note" OR label == "Delete Note" OR name == "Delete" OR label == "Delete")',
			],
			3_000,
		);

		await this.ensureNotesList();

		const escaped = escapePredicateValue(title);
		const noteSelector = `-ios predicate string:(type == "XCUIElementTypeStaticText" OR type == "XCUIElementTypeCell") AND (name CONTAINS[c] "${escaped}" OR label CONTAINS[c] "${escaped}")`;
		await this.driver.waitUntil(
			async () => {
				try {
					const el = await this.driver.$(noteSelector);
					return !(await el.isDisplayed());
				} catch {
					return true;
				}
			},
			{ timeout: 10_000, interval: 500 },
		);
	}

	private async ensureNotesList(): Promise<void> {
		const isComposeVisible = await this.isAnyDisplayed(
			this.composeSelectors,
			1_500,
		);
		if (isComposeVisible) {
			return;
		}

		await this.clickIfVisible(this.backToNotesSelectors, 3_000);
		await this.findFirstDisplayed(this.composeSelectors, 10_000);
	}

	private async findFirstDisplayed(
		selectors: string[],
		timeoutMs: number,
	): Promise<ChainablePromiseElement> {
		const deadline = Date.now() + timeoutMs;
		while (Date.now() < deadline) {
			for (const selector of selectors) {
				try {
					const el = await this.driver.$(selector);
					if (await el.isDisplayed()) {
						return el;
					}
				} catch {
					// Continue polling fallback selectors
				}
			}
			await this.driver.pause(300);
		}
		throw new Error(
			`None of the iOS Notes selectors became visible within ${timeoutMs}ms: ${selectors.join(', ')}`,
		);
	}

	private async isAnyDisplayed(
		selectors: string[],
		timeoutMs: number,
	): Promise<boolean> {
		try {
			await this.findFirstDisplayed(selectors, timeoutMs);
			return true;
		} catch {
			return false;
		}
	}

	private async clickIfVisible(
		selectors: string[],
		timeoutMs: number,
	): Promise<boolean> {
		try {
			const el = await this.findFirstDisplayed(selectors, timeoutMs);
			await el.click();
			return true;
		} catch {
			return false;
		}
	}
}
