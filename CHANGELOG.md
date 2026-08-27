# Changelog

All notable changes to the Bloc Signals Generator extension are documented in
this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.3.0] - 2026-08-27

### Added

- **Wrap with BlocSignalProvider** refactor action, available from the
  lightbulb menu on any Dart widget.
- **Convert to MultiBlocSignalProvider** refactor action: place the cursor on an
  existing `BlocSignalProvider(...)` and it is rewritten as a
  `MultiBlocSignalProvider`, keeping the original provider as the first entry of
  the `providers` list and preserving its `child`.
- Extension icon.

### Fixed

- Wrapping a widget in a provider no longer emits a stray `;` before the comma
  in the `child:` argument.

## [0.1.0] - 2026-08-26

### Added

- `Bloc Signals: Generate Bloc (Event/State/Bloc)` command, available from the
  command palette and the explorer context menu on folders.
- Refactor actions to wrap a widget with `BlocSignalBuilder`,
  `BlocSignalListener`, `BlocSignalConsumer` and `BlocSignalSelector`.
- Dart snippets for the Bloc Signals widgets.
