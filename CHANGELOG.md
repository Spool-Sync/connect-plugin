# Changelog

What an operator sees change when they upgrade this module, newest release
first. `version:` in `module.yaml` is the newest heading below.

## Unreleased

### Added

- **Colour names in the spool picker**: each row of Load spool names the
  spool's colour from SpoolSync (Prusament PLA · Galaxy Black), so spools of
  one material are told apart by more than the swatch, and the search finds
  a spool by its colour. Spools answer it as `color_name`.
- **Colour names on the Tools tab**: a tool with a spool on it names the
  colour after the material (PETG · Jet Black), on the tool tiles, the
  single-tool view and the MMU slots.

### Fixed

- **Filament usage chart colours**: each line is drawn in its filament's own
  colour, not the next colour of a five-colour palette, so the Red spool's
  line is red and two spools no longer share one colour. A faint halo keeps a
  black line visible on the dark theme and a white one on the light theme.

### Changed

- **Assign during a filament change**: a spool can be assigned to a tool, or
  its assignment cleared, while the printer changes filament (BUSY or
  MANIPULATING), so the spool being loaded can be picked as it goes in. The
  material the tool reports is not checked mid-change, as it is still the
  filament going out or none yet. A spool read off an NFC tag still refuses
  a hand assign, and ATTENTION, ERROR and unknown states still refuse both.

## 0.2.2 - 2026-11-27

### Fixed

- **The manifest installs on a released core** (marketplace review of 0.2.1):
  0.2.1 declared `ui.contributes.job_column` and `job_section`, which no
  released Prusa Connect knows yet (prusa3d/prusa-connect#80 is not in
  0.1.0-beta.2), so the host refused the manifest. Those contributions are
  gone from this release. The filament-per-print endpoints remain; the Jobs
  column and print section are not registered, and return once a release
  carries the slots, requiring that core version.
- **The jobs answer only what the caller may see**: `GET /jobs/usage` and
  `GET /jobs/{id}/usage` leave out the rows of printers the caller may not
  observe, as `GET /printers/tools` does.
- The module builds against the official
  `github.com/prusa3d/prusa-connect/sdk` v0.1.0-beta.2, with no `go.mod`
  replace to a fork.

## 0.2.1 - 2026-11-27

### Fixed

- **Egress declared in full** (marketplace review of 0.2.0): `module.yaml`
  now declares `github.com` and `codeload.github.com` on port 443, the hosts
  the OpenPrintTag catalogue import downloads from (GitHub redirects the
  archive to codeload). The `spoolsync_url` entry's `sends` now lists all of
  the printer report: each printer's Connect ID, name, serial number, model,
  status, active tool, the spool in each slot, and the current job's name,
  progress and time remaining.
- The `spoolsync_url` option recommends https, as an http:// address sends
  the SpoolSync token unencrypted.

### Added

- **Filament per print**: the module counts the grams each print takes off
  each spool, from the moment it starts following a print. The Jobs listing
  shows a Filament column, and a print's page lists the spools it used, tool
  by tool. This needs a Prusa Connect with the job slots
  (prusa3d/prusa-connect#80); until a release has them, `go.mod` builds
  against that pull request's SDK.

### Changed

- **Assign during a print**: a spool can be assigned to a tool while the
  printer prints or is paused. The print goes on: the assignment is a record
  and the count starts from that moment. The reported-material and NFC checks
  still apply, and unassign and unload stay refused until the print ends.

## 0.2.0 - 2026-11-23

### Added

- **Load spool knows the tool**: the dialog lists only spools of the material
  the printer reports on the tool (PLA also takes WOOD, PC takes PCCF, FLEX
  takes TPU and TPE), without asking for the material, and Create spool starts
  on that material. The spools nearest the colour the printer reports come
  first. A spool already loaded on another tool comes last, greyed out, and
  picking it asks first, naming the printer and tool it is on.
- **Two-way tools**: a spool assigned to a printer's slot, cleared, or a weight
  corrected in SpoolSync's own UI now reaches the module. SpoolSync sends it
  over an authenticated WebSocket feed, and the module adopts it on its tool.
  The later of the two changes wins, so assigning in either UI is not undone
  by the other. The feed needs `printers:view` on the SpoolSync token; a
  SpoolSync without the feed is followed by polling the same snapshot.

### Fixed

- The Tools tab showed a spool's full weight short by the empty spool, so a
  full spool read as more filament left than it held (868 / 668 g).

## 0.1.0 - 2026-11-23

The first release: SpoolSync in Prusa Connect, as a full replacement for the
Materials extension.

### Added

- **The SpoolSync page** (`/spoolsync`): your inventory at a glance (spools in
  stock, kilograms, materials, the filament used over 30 days, the share of
  each material, a tile per material and the filament left of each type),
  above a searchable list of the materials in stock.
- **Spools and materials**: add spools of a catalogue or custom material, edit,
  archive, merge and delete them, keep them in storage locations, star
  favourite materials. The OpenPrintTag catalogue is imported for picking a
  material.
- **The printer's Tools tab**: what is on each tool and MMU slot. Assign a
  spool, create one on the spot, change or unassign it. A spool the printer
  read off an OpenPrintTag NFC tag is added in one step, asking for its weight
  only when neither the tag nor the catalogue knows it, and linked to its
  catalogue material.
- **Weights kept in step**: while a printer prints, the filament it feeds is
  counted off the spool on each tool, from the tag's consumed weight or from
  the tool's odometer, and written once per whole gram.
- **Two ways to run**: with a SpoolSync server (`spoolsync_url` and
  `spoolsync_token`), where SpoolSync keeps the inventory and also sees each
  printer, its job and the spool in each slot; or **standalone**, with both
  left empty, where the module keeps the inventory in its own database and
  imports the catalogue itself.
