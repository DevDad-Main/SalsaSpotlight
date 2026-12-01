# SalsaSpotlight Roadmap

## Product Direction

SalsaSpotlight should feel like a premium macOS-inspired command surface on Windows, with the polish and visual restraint seen in WacOS, without becoming a Windows shell replacement.

**Primary design references**
- WacOS: https://github.com/renzyxx/WacOS
- macOS 27 / Golden Gate: frosted liquid glass, unified toolbars, understated depth and soft, highly legible surfaces
- macOS Tahoe: clear glass with refraction-like highlights, but adapted for Windows wallpaper and themes
- macOS Sequoia: calm spacing, familiar panel hierarchy and restrained control treatment
- Leopard: optional nostalgic Aqua/gel look, not the default experience

**Important guardrails**
- [ ] Keep the existing Spotlight-first workflow and Windows keyboard habits
- [ ] Keep every current QOL shortcut discoverable inside search: apps, files, folders, calculator, web search, clipboard, settings, task manager, lock, updates and show-in-folder
- [ ] Do not require administrator access, shell replacement, Explorer hooks or WacOS-only system components
- [ ] Do not copy WacOS proprietary assets, icons, fonts or branding
- [ ] Use original Electron/HTML/CSS implementations inspired by the visual qualities below
- [ ] Preserve local-first behavior and avoid adding telemetry or account requirements

**Visual principles**
- Real depth from blurred wallpaper context, thin highlights and soft shadows
- One consistent glass language across Spotlight, details, settings and widgets
- Larger, more breathable spacing for premium feel
- Clear hierarchy: one primary action, secondary actions, concise metadata
- Refined icon tiles rather than generic flat buttons
- Motion that communicates state, never motion that delays interaction
- Excellent light, dark and system-theme support
- Native-feeling Windows fallback for low-spec PCs and effects-disabled modes

## Current State

- ✅ Vite + React + TypeScript dashboard build system
- ✅ `npm run build` succeeds
- ✅ React dashboard components: Weather, Calendar, System, Photos, Tasks, Music and Clock
- ✅ react-grid-layout integration with responsive layouts
- ✅ macOS-inspired glassmorphism dashboard with edit mode, drag, resize and context menu
- ✅ Existing Electron launcher with app, file, folder, command, web and calculator search
- ✅ Typo-tolerant, multi-word search with frecency and query-combo ranking
- ✅ Clipboard history through `clip` and clipboard search results
- ✅ Quick search chips for apps, folders, files and calculator
- ✅ Details panel for selected search results and contextual actions
- ✅ Keyboard shortcut overlay via `?`, `keys`, `keybinds` or `shortcuts`
- ✅ Show-in-folder support
- ✅ Windows Settings command
- ✅ System settings, Task Manager and Lock PC commands
- ✅ Tray menu, global shortcuts and auto-updater integration in `main.js`
- ✅ 13 legacy floating widget types and desktop visibility modes
- ✅ Live weather, system stats, GPU stats, storage and hardware information
- ✅ Settings persistence in the per-user Electron data directory
- ✅ Remote `main` is fully pulled; local work is rebased on top
- ✅ `main.new.js` now starts from the complete working `main.js` implementation, preserving its launcher, search, widget, tray, hotkey, settings and updater behavior
- ✅ React dashboard added with Windows branding, responsive layout persistence and dashboard IPC
- ✅ Dashboard widget manager supports adding/removing widgets, per-widget configuration and confirmed layout reset
- ✅ Dashboard options and reminders persist through validated main-process settings IPC
- ✅ Photos use a user-selected local folder; music controls use the active Windows media session
- ✅ Weather, clock, calendar and system monitor options are configurable; fabricated calendar events were removed
- ✅ Spotlight details show file metadata and folder contents, with clipboard previews masking likely secrets
- ✅ Settings has focused navigation, a live Spotlight preview, appearance presets and validated built-in command aliases
- ✅ Search can open common Windows Settings pages directly, including display, sound, network, accessibility and update settings
- ✅ Privacy settings explain local storage, weather, web search, updates and optional legacy widget network traffic; automatic location uses HTTPS
- ✅ Settings writes use atomic replacement and flush pending changes on quit; Spotlight and Settings support focus rings, reduced motion and forced colors
- ✅ Dashboard widget editing supports keyboard move/resize/removal, modal focus management, reduced motion and forced colors
- ✅ Settings use a versioned migration path for legacy formats and preserve future-version files as read-only
- ✅ Corrupt settings are backed up before defaults load; writes are blocked if backup fails
- ✅ Prevent duplicate Spotlight windows by gating secondary-process startup and making activation focus an existing window
- ✅ Dashboard assets and entry point included in the Electron package configuration
- ✅ `npm test`, TypeScript checks, syntax checks, renderer build and Windows installer packaging pass
- ✅ Runtime dependency audit is clean; remaining findings are moderate advisories in the build toolchain
- ✅ User confirms the installed app launches and works; the full migration-parity matrix still has unverified cases

## 🔴 Critical - Complete the React Migration

### 1. Switch to and verify the migrated main process

`package.json` now selects `main.new.js`. It was based on the complete `main.js` implementation rather than the incomplete migration draft, then extended with the React dashboard. Keep `main.js` as a fallback until the new entry point passes runtime and packaging checks.

- [x] Preserve existing launcher, search, system-data, widget IPC and event-broadcast behavior from `main.js`
- [x] Preserve settings load/save, tray, global shortcuts and auto-updater behavior
- [x] Add dashboard window creation, search/tray entry points and lifecycle handling
- [x] Add validated responsive-layout get/set IPC and persist it separately from legacy widget layout
- [x] Configure the Vite dashboard build, renderer typings and Electron packaging allowlist
- [x] Confirm the installed app launches and the core experience works (user-tested)
- [ ] Verify fallback behavior for blocked PowerShell/locked-down Windows images
- [ ] Remove or retire individual widget windows and legacy `grid.js`
- [ ] Remove `main.js` only after the new entry point passes all runtime and packaging checks

### 2. Verify migration parity

- [ ] Smoke-test calculator, app/file/folder search, typo tolerance and frecency
- [ ] Smoke-test clipboard history, show-in-folder and Windows Settings
- [ ] Smoke-test Spotlight Settings, Task Manager, Lock PC and update command
- [ ] Smoke-test tray menu, global hotkeys and widget visibility/desktop modes
- [ ] Smoke-test auto-update installation

### 3. Replace the dashboard and add persistence

- [x] Save the React grid layout separately as `prefs.dashboardLayout`
- [x] Restore saved responsive layouts when the dashboard opens
- [x] Add dashboard get/set-layout IPC and persist through settings
- [x] Persist per-breakpoint layout without overwriting the legacy desktop widget layout
- [x] Persist widget options and selected sizes
- [x] Add reset-layout confirmation
- [ ] Add layout migration for users upgrading from legacy widget windows

## 🟡 High - Premium Spotlight Experience

### 4. Redesign the Spotlight shell

Create a cohesive polished search surface inspired by WacOS's visual quality, but retain the existing SalsaSpotlight name and Windows-first behavior.

- [x] Replace the current basic border/shadow treatment with a refined multi-layer glass shell
- [x] Add a subtle top highlight and interior edge lighting
- [x] Improve search-bar proportions and visual weight
- [x] Improve app/icon rendering, especially for missing or low-resolution icons
- [ ] Use a consistent 4 px/8 px spacing system
- [x] Make the result list feel more spacious and deliberate
- [x] Improve selected-row background, border and text contrast
- [x] Add category-specific icon tiles with stronger yet restrained color
- [x] Improve grouped result headers and vertical rhythm
- [x] Make clipboard, calculation, command and web results visually distinct
- [x] Improve light-mode contrast and dark-mode readability
- [ ] Add optional transparent, mica, frosted, aurora and solid glass styles
- [ ] Add a real performance mode that disables costly effects
- [ ] Avoid a wallpaper-dependent result that becomes unreadable

### 5. Improve search result organization

- [x] Preserve instant first-result behavior
- [x] Keep long result sets scrollable and keyboard selection in view
- [x] Add visible category tabs or filters: Applications, Files, Actions, Clipboard and Web
- [x] Keep `type:` and `in:` filters working alongside visual filters
- [x] Improve empty, no-match and first-run states
- [ ] Show richer metadata only when useful
- [x] Improve matched-character highlighting
- [x] Add a clear "best match" primary result treatment
- [ ] Add application categories and pinned/frequent applications
- [x] Add searchable deep links for common Windows Settings pages
- [ ] Improve Windows settings/tool icons and complete indexing parity
- [ ] Add query suggestions for typos and incomplete input
- [x] Make result count and result priority understandable
- [x] Improve assistive text for screen readers

### 6. Keep QOL shortcuts central

These features are essential to the SalsaSpotlight identity and must remain immediately available.

- [x] Add a visible keyboard-shortcut/help affordance without clutter
- [x] Make the keyboard-shortcut panel fit its content and scroll within screen limits
- [x] Add direct actions for open, show in folder, copy and reveal
- [ ] Add run-as action for supported apps
- [x] Preserve Ctrl+Enter for show-in-folder
- [x] Preserve Escape, Enter and arrow-key navigation
- [x] Add Home/End and Page Up/Page Down result navigation
- [x] Keep query-prefix shortcuts: `type:`, `in:`, `ext:`, `.exe`, `glob` and regex
- [x] Keep calculator quick entry and copy-answer behavior
- [x] Keep `clip` and `clip <text>` clipboard search
- [x] Keep `settings`, `taskmgr`, `lock`, update and reset-layout commands
- [x] Keep quick chips for apps, folders, files and calculator
- [x] Add user-editable command aliases restricted to supported built-in actions
- [ ] Add a configurable action panel to the details card
- [ ] Add optional custom search engines
- [ ] Add launch-with-command support for scripts or tools

### 7. Refine details and preview behavior

- [ ] Add a premium, compact preview card beside selected results
- [x] Preview file type, size, modified date and location
- [ ] Preview application publisher/version when available
- [x] Preview folder contents or a small file summary
- [x] Add contextual actions to the details card
- [x] Add clipboard value preview with privacy-safe masking for secrets
- [ ] Prevent details panel from shifting the search surface unexpectedly
- [ ] Add smooth enter/exit and result-change transitions
- [ ] Add keyboard shortcuts for each preview action

### 8. Improve settings UX

- [x] Restructure settings into focused macOS-style sidebar sections
- [x] Add Search, Appearance, Widgets, Hotkeys, Updates and Privacy sections
- [x] Replace dense platform-like controls with polished cards and groups
- [x] Add live Spotlight preview
- [ ] Add live widget preview
- [x] Add appearance presets for System, Sequoia, Tahoe-inspired and Golden-Gate-inspired styles; retain Light/Dark theme choices
- [x] Add accent-color swatches
- [ ] Add a custom accent color picker
- [x] Add glass style, opacity and blur controls with a live preview
- [x] Add appearance reset to defaults
- [ ] Add per-setting reset controls
- [ ] Improve validation and disable unsupported combinations clearly
- [ ] Add search for settings
- [ ] Improve plugin-free settings data validation

## 🟡 Important - Dashboard and Widgets

### 9. Premium dashboard presentation

- [ ] Redesign the dashboard menu bar into a compact, Windows-aware unified toolbar
- [ ] Remove the unrelated macOS Finder branding where it implies unsupported shell behavior
- [ ] Make "Edit Widgets" a clear, contextual mode
- [ ] Improve edit-mode jiggle, handles and resize affordances
- [x] Add keyboard editing: Delete, arrows, Shift+arrows and Escape
- [ ] Add undo for dashboard widget editing
- [ ] Add drag and resize snap feedback
- [ ] Add staggered, low-motion entrance animations
- [ ] Improve widget hover and focus states
- [x] Add an accessible empty state with a direct widget-manager action
- [ ] Add an Add Widgets sheet or popover instead of multiple small dock buttons
- [ ] Add widget category search and recent widgets
- [ ] Make dashboard opening feel like a premium Quick Look/panel rather than a static page
- [ ] Improve multi-monitor placement and remember per-screen layout
- [ ] Keep a compact dashboard layout on small and low-resolution displays

### 10. Complete widget persistence and management

- [x] Add and remove widgets from the dashboard manager
- [x] Configure weather location and units
- [x] Configure clock format and time zone
- [ ] Configure world-clock city list
- [x] Configure calendar start day
- [ ] Configure calendar holidays
- [x] Configure system monitor graphs, battery visibility and refresh interval
- [x] Configure photo source for memory highlights using a local folder
- [x] Configure music widget to use the active Windows media session
- [x] Configure task/reminder data source using local app settings
- [x] Sync widget settings with main-process state
- [ ] Add widget export/import for layouts and options
- [x] Add confirmed layout reset without deleting unrelated preferences
- [ ] Add collision, snap, scale and compact-mode options

### 11. Additional widgets

- [ ] World Clock
- [ ] PC Specs
- [ ] Storage / Disk usage
- [ ] GPU Monitor
- [ ] Network Monitor
- [ ] Battery / power status
- [ ] Countdown
- [ ] Timer
- [ ] Stopwatch
- [ ] Daily Quote
- [ ] Day / year progress
- [ ] Notes
- [ ] Reminders
- [ ] Frequent Apps
- [ ] Clipboard History
- [ ] Quick Actions
- [ ] Focus/Do Not Disturb timer
- [ ] Calendar agenda
- [ ] Recent files

## 🟢 Nice to Have - Premium System Features

### 12. Search intelligence

- [ ] Add recent searches to the no-query state
- [ ] Learn application and command usage without leaking data
- [ ] Improve typo ranking and multi-word matching
- [ ] Add abbreviations and acronyms
- [ ] Add Windows executable aliases
- [x] Add searchable deep links to common Windows Settings pages
- [ ] Complete Start Menu, Control Panel and Windows Settings indexing parity
- [ ] Improve file index freshness and incremental indexing
- [ ] Add optional search exclusions
- [ ] Add recent, top, downloaded and modified file sources
- [ ] Improve UNC/network path handling

### 13. Personalization

- [ ] Wallpaper picker and live preview
- [ ] Per-monitor wallpapers
- [ ] Preset packs for Glass, Frost, Aura, Sequoia and Tahoe-inspired looks
- [ ] Optional Leopard/Aqua preset
- [ ] Accent-aware frosted surfaces
- [ ] Icon style choices
- [ ] Text and control density choices
- [ ] Reduced-motion mode
- [ ] Compact/comfortable search modes
- [ ] Optional top/bottom/search placement

### 14. Reliability and accessibility

- [ ] Keyboard-only end-to-end navigation across every app surface
- [x] Add visible keyboard focus rings to Spotlight and Settings controls
- [x] Add forced-colors support for Spotlight and Settings
- [x] Add programmatic labels to Settings controls and navigation
- [x] Add keyboard move/resize/removal and screen-reader instructions for dashboard widgets
- [x] Add focus trapping, Escape-to-close and focus restoration to the widget manager
- [x] Add visible dashboard focus rings, reduced-motion handling and forced-colors support
- [ ] Add screen-reader labels for every action across all app surfaces
- [ ] Respect Windows text scaling
- [x] Respect reduced-motion preferences in Spotlight and Settings
- [ ] Respect Windows transparency settings
- [ ] Test on 100%, 125%, 150%, 175% and 200% scaling
- [ ] Test 1280×720, 1920×1080 and ultrawide layouts
- [ ] Test multi-monitor DPI changes
- [ ] Improve error reporting and app recovery
- [x] Preserve a backup of unreadable settings before recovery
- [x] Write settings through atomic replacement and flush pending changes on quit
- [x] Add settings schema/version migration with a future-version read-only warning
- [x] Document privacy behavior for every network call

### 15. Developer experience

- [ ] Add ESLint and Prettier
- [ ] Enable TypeScript strict mode incrementally
- [ ] Split the monolithic `main.js` by concern
- [ ] Add IPC API typing
- [ ] Add renderer component tests
- [ ] Add search/ranking unit tests
- [ ] Add settings migration tests
- [ ] Add Electron integration tests for window and tray behavior
- [x] Make `npm run dev` launch Vite and Electron together reliably
- [ ] Add automated build checks for current Node and Electron versions
- [ ] Add screenshots or story fixtures for visual regression testing

## File Reference

```text
main.js                    # Legacy Electron process retained as a fallback/reference
main.new.js                # Active Electron process with React dashboard integration
preload.js                 # Electron renderer bridge
grid.js                    # Legacy widget layout implementation
renderer/
  index.html               # Current Spotlight launcher
  style.css                # Current Spotlight visual styles
  renderer.js              # Current launcher interactions
  settings.html/js         # Current settings UI
  widget.html/js/css       # Legacy individual widget UI
src/renderer/
  index.html               # React/Vite entry
  dashboard.html           # React dashboard window
  dashboard.tsx            # Dashboard mount
  components/
    App.tsx                # React dashboard shell
    GlassCard.tsx          # Shared glass surface
    widgets/               # Weather, calendar, system, photos, tasks, music and clock
  utils/cn.ts
vite.config.js
package.json
package-lock.json
```

## Recommended Implementation Order

1. **Run isolated Electron smoke checks and verify migration parity**
2. **Finish dashboard widget management and settings persistence**
3. **Modernize Spotlight details, settings and visual modes**
4. **Complete Windows search parity and remaining widgets**
5. **Add accessibility, multi-monitor and visual regression checks**
6. **Retire legacy main/widget code after parity is verified**
7. **Build and test an installer for each release**

## Commands

```powershell
cd C:\Users\olive\Spotlight
npm install
npm run build
npm start
npm run dev
```
