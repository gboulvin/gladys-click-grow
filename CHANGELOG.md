# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

### Fixed

- An error of Gladys right after the connection (restart, too many requests) no longer stops the integration.

## [1.1.0] - 2026-12-04

### Added

- First version of the Click & Grow integration: one device per smart garden (water level, grow light), read from the Click & Grow cloud with the account email and password.
- Scene triggers `water_low` and `water_refilled`, scene action `refresh_gardens`, dashboard widget `gardens`, and a "Test the connection" button.
- Manifest texts, documentation and messages in English, French, German and Spanish; new cover image.

### Removed

- The template's demonstration devices, weather provider, scene entries and widget.

### Changed

- Checked the SDK: `@gladysassistant/integration-sdk` 0.16.1 is already the latest version.

[Unreleased]: https://github.com/gboulvin/gladys-click-grow/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-click-grow/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-click-grow/releases/tag/v1.1.0
