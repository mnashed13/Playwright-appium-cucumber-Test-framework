import fs from 'node:fs';
import path from 'node:path';

export const IOS_NOTES_CONFIG = {
	defaultBundleId: 'com.apple.mobilenotes',
	simulatorBundleId: 'com.example.notes',
	defaultAppRelativePath: 'apps/ios/NotesApp.app',
} as const;

export const ANDROID_NOTES_CONFIG = {
	defaultPackageName: 'org.fossify.notes',
	defaultActivity: 'org.fossify.notes.activities.MainActivity',
	defaultApkUrl:
		'https://github.com/FossifyOrg/Notes/releases/download/1.7.0/notes-13-foss-release.apk',
	defaultApkRelativePath: 'apps/android/fossify-notes.apk',
} as const;

export function resolveIosAppPath(
	env: NodeJS.ProcessEnv = process.env,
): string | undefined {
	const explicitPath = env.IOS_APP_PATH?.trim();
	if (explicitPath) {
		return explicitPath;
	}

	const defaultPath = path.resolve(
		process.cwd(),
		IOS_NOTES_CONFIG.defaultAppRelativePath,
	);
	return fs.existsSync(defaultPath) ? defaultPath : undefined;
}

export function resolveAndroidApkPath(
	env: NodeJS.ProcessEnv = process.env,
): string | undefined {
	const explicitPath = env.ANDROID_APP_PATH?.trim();
	if (explicitPath) {
		return explicitPath;
	}

	const defaultPath = path.resolve(
		process.cwd(),
		ANDROID_NOTES_CONFIG.defaultApkRelativePath,
	);
	return fs.existsSync(defaultPath) ? defaultPath : undefined;
}
