import type { Browser } from 'webdriverio';
import type { Platform } from '../config/types';
import { AndroidNotesPage } from './android-notes.page';
import { IosNotesPage } from './ios-notes.page';
import type { NotesPage } from './notes.page.interface';

export function createNotesPage(driver: Browser, platform: Platform): NotesPage {
	return platform === 'ios'
		? new IosNotesPage(driver)
		: new AndroidNotesPage(driver);
}
