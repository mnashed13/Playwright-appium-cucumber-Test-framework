#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
APP_DIR="$ROOT_DIR/apps/ios/NotesApp.app"
SDK_PATH="$(xcrun --sdk iphonesimulator --show-sdk-path)"
ARCH="$(uname -m)"

mkdir -p "$APP_DIR"

xcrun --sdk iphonesimulator swiftc \
	-sdk "$SDK_PATH" \
	-target "${ARCH}-apple-ios16.0-simulator" \
	-framework UIKit \
	-parse-as-library \
	"$ROOT_DIR/sample-apps/ios-notes/NotesApp.swift" \
	-o "$APP_DIR/NotesApp"

cp "$ROOT_DIR/sample-apps/ios-notes/Info.plist" "$APP_DIR/Info.plist"
codesign --force --sign - "$APP_DIR"

echo "Built iOS Notes simulator app at $APP_DIR"
