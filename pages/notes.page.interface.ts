export interface NotesPage {
	waitForAppReady(): Promise<void>;
	createNote(title: string, body: string): Promise<void>;
	isNotePresent(title: string): Promise<boolean>;
	openNoteByTitle(title: string): Promise<void>;
	getCurrentNoteContent(): Promise<string>;
	deleteNoteByTitle(title: string): Promise<void>;
}
