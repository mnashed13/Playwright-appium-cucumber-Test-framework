import type { Browser, ChainablePromiseElement } from 'webdriverio';
import type { NotesPage } from './notes.page.interface';

function escapeUiSelectorString(value: string): string {
	return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

export class AndroidNotesPage implements NotesPage {
	private readonly pkg = 'org.fossify.notes';

	private readonly toolbarSelector = `id=${this.pkg}:id/main_toolbar`;
	private readonly newNoteSelectors = [
		`id=${this.pkg}:id/new_note`,
		'~Create a new note',
	];
	private readonly newNoteTitleInputSelector = `id=${this.pkg}:id/locked_note_title`;
	private readonly textNoteTypeSelector = `id=${this.pkg}:id/type_text_note`;
	private readonly dialogConfirmSelector = 'id=android:id/button1';
	private readonly noteEditorSelector = `id=${this.pkg}:id/text_note_view`;
	private readonly saveNoteSelector = `id=${this.pkg}:id/save_note`;
	private readonly openNoteSelectors = [
		`id=${this.pkg}:id/open_note`,
		'~Open note',
	];
	private readonly openNoteListSelector = `id=${this.pkg}:id/dialog_open_note_list`;
	private readonly openNoteItemTitleSelector = `id=${this.pkg}:id/open_note_item_title`;
	private readonly deleteNoteSelectors = [
		`id=${this.pkg}:id/delete_note`,
		'~Delete note',
	];

	constructor(private readonly driver: Browser) {}

	async waitForAppReady(): Promise<void> {
		// Dismiss any optional first-run / What's New dialog if present.
		await this.clickIfVisible([this.dialogConfirmSelector], 3_000);

		await this.findFirstDisplayed(
			[this.toolbarSelector, this.noteEditorSelector],
			20_000,
		);
	}

	async createNote(title: string, body: string): Promise<void> {
		const newNoteBtn = await this.findFirstDisplayed(
			this.newNoteSelectors,
			15_000,
		);
		await newNoteBtn.click();

		const titleInput = await this.driver.$(this.newNoteTitleInputSelector);
		await titleInput.waitForDisplayed({ timeout: 10_000 });
		await titleInput.setValue(title);

		await this.clickIfVisible([this.textNoteTypeSelector], 1_000);

		const okButton = await this.driver.$(this.dialogConfirmSelector);
		await okButton.waitForDisplayed({ timeout: 10_000 });
		await okButton.click();

		const editor = await this.driver.$(this.noteEditorSelector);
		await editor.waitForDisplayed({ timeout: 15_000 });
		await editor.click();
		await editor.setValue(body);

		await this.clickIfVisible([this.saveNoteSelector], 2_000);

		try {
			await this.driver.hideKeyboard();
		} catch {
			// Keyboard may already be hidden
		}
		await this.driver.pause(500);
	}

	async isNotePresent(title: string): Promise<boolean> {
		if (!(await this.isOpenNoteVisible(3_000))) {
			const currentTitle = (await this.getToolbarTitle()).trim();
			return currentTitle === title || currentTitle.includes(title);
		}

		await this.openNotePicker();
		try {
			const items = await this.driver.$$(this.openNoteItemTitleSelector);
			for (const item of items) {
				const text = (await item.getText()).trim();
				if (text === title || text.includes(title)) {
					return true;
				}
			}
			return false;
		} finally {
			await this.driver.back();
			const toolbar = await this.driver.$(this.toolbarSelector);
			await toolbar.waitForDisplayed({ timeout: 10_000 });
		}
	}

	async openNoteByTitle(title: string): Promise<void> {
		if (!(await this.isOpenNoteVisible(3_000))) {
			const currentTitle = (await this.getToolbarTitle()).trim();
			if (currentTitle !== title && !currentTitle.includes(title)) {
				throw new Error(
					`Note "${title}" not found; current single-note toolbar title is "${currentTitle}".`,
				);
			}
			const editor = await this.driver.$(this.noteEditorSelector);
			await editor.waitForDisplayed({ timeout: 15_000 });
			return;
		}

		await this.openNotePicker();
		const escaped = escapeUiSelectorString(title);
		const noteItem = await this.findFirstDisplayed(
			[
				`android=new UiSelector().resourceId("${this.pkg}:id/open_note_item_title").text("${escaped}")`,
				`android=new UiSelector().resourceId("${this.pkg}:id/open_note_item_title").textContains("${escaped}")`,
			],
			10_000,
		);
		await noteItem.click();

		const editor = await this.driver.$(this.noteEditorSelector);
		await editor.waitForDisplayed({ timeout: 15_000 });
	}

	async getCurrentNoteContent(): Promise<string> {
		const editor = await this.driver.$(this.noteEditorSelector);
		await editor.waitForDisplayed({ timeout: 15_000 });
		return await editor.getText();
	}

	async deleteNoteByTitle(title: string): Promise<void> {
		await this.openNoteByTitle(title);

		const deletedDirect = await this.clickIfVisible(
			this.deleteNoteSelectors,
			2_500,
		);

		if (!deletedDirect) {
			const overflowBtn = await this.findFirstDisplayed(
				[
					'~More options',
					'android=new UiSelector().descriptionContains("More options")',
				],
				10_000,
			);
			await overflowBtn.click();

			const deleteOption = await this.findFirstDisplayed(
				[
					'android=new UiSelector().text("Delete note")',
					'android=new UiSelector().textContains("Delete")',
				],
				10_000,
			);
			await deleteOption.click();
		}

		const confirmDeleteBtn = await this.driver.$(this.dialogConfirmSelector);
		await confirmDeleteBtn.waitForDisplayed({ timeout: 10_000 });
		await confirmDeleteBtn.click();

		const toolbar = await this.driver.$(this.toolbarSelector);
		await toolbar.waitForDisplayed({ timeout: 15_000 });
	}

	private async isOpenNoteVisible(timeoutMs = 3_000): Promise<boolean> {
		try {
			await this.findFirstDisplayed(this.openNoteSelectors, timeoutMs);
			return true;
		} catch {
			return false;
		}
	}

	private async getToolbarTitle(): Promise<string> {
		try {
			const titleEl = await this.driver.$(
				`//*[@resource-id="${this.pkg}:id/main_toolbar"]//android.widget.TextView`,
			);
			if (await titleEl.isDisplayed()) {
				return await titleEl.getText();
			}
		} catch {
			// Toolbar title element may not be present
		}
		return '';
	}

	private async openNotePicker(): Promise<void> {
		const openBtn = await this.findFirstDisplayed(
			this.openNoteSelectors,
			15_000,
		);
		await openBtn.click();

		const list = await this.driver.$(this.openNoteListSelector);
		await list.waitForDisplayed({ timeout: 10_000 });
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
			`None of the Android Notes selectors became visible within ${timeoutMs}ms: ${selectors.join(', ')}`,
		);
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
