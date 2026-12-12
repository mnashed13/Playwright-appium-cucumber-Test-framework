const fs = require('node:fs');
const https = require('node:https');
const path = require('node:path');

const DEFAULT_APK_URL =
	'https://github.com/FossifyOrg/Notes/releases/download/1.7.0/notes-13-foss-release.apk';
const TARGET_PATH = path.resolve(
	__dirname,
	'../apps/android/fossify-notes.apk',
);
const MIN_APK_BYTES = 100 * 1024;
const MAX_REDIRECTS = 10;

function isValidApk(filePath) {
	if (!fs.existsSync(filePath)) {
		return false;
	}
	const stats = fs.statSync(filePath);
	if (stats.size < MIN_APK_BYTES) {
		return false;
	}
	const fd = fs.openSync(filePath, 'r');
	try {
		const header = Buffer.alloc(4);
		fs.readSync(fd, header, 0, 4, 0);
		return header[0] === 0x50 && header[1] === 0x4b && header[2] === 0x03 && header[3] === 0x04;
	} finally {
		fs.closeSync(fd);
	}
}

function downloadFile(url, destination, redirectsLeft = MAX_REDIRECTS) {
	return new Promise((resolve, reject) => {
		https
			.get(
				url,
				{
					headers: {
						'User-Agent': 'playwright-appium-test-project-setup',
						Accept: 'application/octet-stream',
					},
				},
				(response) => {
					const statusCode = response.statusCode || 0;
					if (statusCode >= 300 && statusCode < 400 && response.headers.location) {
						response.resume();
						if (redirectsLeft <= 0) {
							reject(new Error(`Too many redirects downloading ${url}`));
							return;
						}
						const nextUrl = new URL(response.headers.location, url).toString();
						downloadFile(nextUrl, destination, redirectsLeft - 1).then(resolve, reject);
						return;
					}

					if (statusCode !== 200) {
						response.resume();
						reject(new Error(`Failed to download APK (${statusCode}) from ${url}`));
						return;
					}

					fs.mkdirSync(path.dirname(destination), { recursive: true });
					const tempPath = `${destination}.tmp`;
					const fileStream = fs.createWriteStream(tempPath);

					response.pipe(fileStream);
					fileStream.on('finish', () => {
						fileStream.close(() => {
							fs.renameSync(tempPath, destination);
							resolve();
						});
					});
					fileStream.on('error', (err) => {
						fileStream.close(() => {
							if (fs.existsSync(tempPath)) {
								fs.unlinkSync(tempPath);
							}
							reject(err);
						});
					});
				},
			)
			.on('error', reject);
	});
}

async function main() {
	const force = process.argv.includes('--force');
	const customPath = process.env.ANDROID_APP_PATH?.trim();

	if (customPath) {
		if (fs.existsSync(customPath)) {
			console.log(`Using ANDROID_APP_PATH=${customPath}; skipping download.`);
			return;
		}
		throw new Error(`ANDROID_APP_PATH is set to "${customPath}" but file does not exist.`);
	}

	if (!force && isValidApk(TARGET_PATH)) {
		console.log(`Android Notes APK already cached at ${TARGET_PATH}`);
		return;
	}

	const url = process.env.ANDROID_NOTES_APK_URL || DEFAULT_APK_URL;
	console.log(`Downloading Fossify Notes APK from ${url}...`);
	await downloadFile(url, TARGET_PATH);

	if (!isValidApk(TARGET_PATH)) {
		fs.unlinkSync(TARGET_PATH);
		throw new Error(`Downloaded file at ${TARGET_PATH} is not a valid APK.`);
	}

	const sizeMb = (fs.statSync(TARGET_PATH).size / (1024 * 1024)).toFixed(2);
	console.log(`Downloaded valid Android Notes APK (${sizeMb} MB) to ${TARGET_PATH}`);
}

main().catch((err) => {
	console.error(err);
	process.exit(1);
});
