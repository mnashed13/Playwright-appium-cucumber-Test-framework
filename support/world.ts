import { setWorldConstructor, World, type IWorldOptions } from '@cucumber/cucumber';
import { remote, type Browser } from 'webdriverio';
import {
	createDriverOptions,
	getExecutionTarget,
	getPlatform,
} from '../config/provider.factory';
import type { ExecutionTarget, Platform } from '../config/types';
import { createNotesPage } from '../pages/notes.page.factory';
import type { NotesPage } from '../pages/notes.page.interface';

export class CustomWorld extends World {
	public driver?: Browser;
	public platform: Platform;
	public executionTarget: ExecutionTarget;
	public notesPage?: NotesPage;

	constructor(options: IWorldOptions) {
		super(options);
		this.platform = getPlatform();
		this.executionTarget = getExecutionTarget();
	}

	async initDriver(
		platform: Platform = this.platform,
		target: ExecutionTarget = this.executionTarget,
	): Promise<Browser> {
		this.platform = platform;
		this.executionTarget = target;

		const opts = createDriverOptions(platform, target);
		this.driver = await remote(opts);
		this.notesPage = createNotesPage(this.driver, platform);
		return this.driver;
	}

	getNotesPage(): NotesPage {
		if (!this.notesPage) {
			throw new Error('NotesPage is not initialized. Ensure initDriver() ran in Before hook.');
		}
		return this.notesPage;
	}

	async cleanup(): Promise<void> {
		try {
			if (this.driver) {
				await this.driver.deleteSession();
			}
		} finally {
			this.driver = undefined;
			this.notesPage = undefined;
		}
	}
}

setWorldConstructor(CustomWorld);
