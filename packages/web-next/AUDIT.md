# web-next audit — YNAB fidelity, mobile, Actual warts (2026-12-01)

Requested by the user after testing against real data: "Actual's mobile UI was useless and handicapped… you inherited it… you included warts of Actual's old UI… why include Actual's feature flags (e.g. redesigned sidebar)… I cannot add another category… you didn't follow YNAB's design accurately."

Principle from now on: **Actual's capabilities and terminology, YNAB's design.** Parity means data and features, never Actual's UI structure, experiments or quirks.

Evidence: side-by-side captures in `.dev/shots/` (`cmp-budget.png`, `cmp-register.png`, `m-all.png` vs `y-all.png`) against `design-reference/ynab/`.

## A. Bugs reported

- [x] Bank sync providers all showed "not configured" (Enable Banking included): the status check read `r.data.configured`, but loot-core's `post()` already unwraps `data`. Fixed in `features/banksync/useBankSync.ts`.
- [x] Mobile transaction editor Payment/Deposit toggle unreadable in dark mode (white text on a white pill). Fixed.
- [x] "Cannot add another category": on desktop the add button is invisible until you hover the group row and is labelled only "Category"; on phone there is no way to add a category at all.

## B. Actual warts and flags to remove

web-next mirrors desktop-client's _experimental_ flags in Settings → Experimental. Only `flags.currency` is read by loot-core (formula currency formatting); every other flag is a UI switch.

- [x] Remove the Experimental section. Ship finished features always on: balance forecast, budget analysis, Sankey, Monte Carlo, formula cards and rule formulas, budget automations.
- [x] `newSidebarUI`: drop the flag; ship one sidebar that takes the best of both (YNAB section style, account search, drag between groups, sync dots, hover card).
- [x] `goalTemplatesEnabled` / `goalTemplatesUIEnabled`: automations are YNAB's Targets — always on. Remove the "Add a template line to this category's notes (#template 50)" hint.
- [x] `actionTemplating` (deprecated by Actual): no "enable" toggle; existing templates stay visible and can only be switched to a formula or cleared.
- [x] `mobileCalculator`: the keypad is the only mobile amount input (YNAB).
- [x] `currency`: becomes a normal setting in Formatting (it is a real budget option), still stored as `flags.currency` for loot-core.
- [x] Budget inspector "Budget actions" stack of buttons → YNAB's **Auto-Assign** card listing each option _with the amount it would set_ (last month, averages, template, zero).
- [x] Register scheduled rows: inline Missed/Due/Post/Skip pills → YNAB's collapsible **Scheduled transactions** band with the actions in a row menu.
- [x] Mobile "Use my location for nearby payees" line on every new transaction → only inside the payee picker as YNAB's "Near you" card.

- [x] Privacy mode weaker than desktop (reported): coverage was opt-in per element and `data-privacy` sat on the layout div, so popovers, pills, charts and ~25 screens showed amounts. Now: Redacted Script scribbles (desktop's font) plus a light smear, on `<html>` so portals are covered; every amount, pill, amount input (until focused) and chart text is hidden; hover reveals; works on mobile too (desktop disables it on phones).
- [x] Inspector "Goal" card: the "#template" hint is gone; YNAB's "How much do you need for X?" + Create goal / Edit goal (automations editor) merged into one card.

## C. Desktop — YNAB design gaps

- [x] Inspector **Goal/Target card** in YNAB style: empty state "How much do you need for X?" + "Create target" opening the automations editor; when set: progress ring, needed this month / funded / to go.
- [x] **To Budget card "Assign ▾"** (YNAB's Auto-Assign popover): Underfunded (templates), Budgeted last month, Spent last month, 3/6/12-month averages, Reset — each with the amount, applied to all categories.
- [x] **Filter chips** above the table: All · Underfunded · Overfunded · Money available (+ overspent chip when relevant). Pure client-side filtering of rows.
- [x] Group row **"⊕ Add category"** pill always visible on hover _and_ keyboard-focusable, labelled "Add category"; new category inserted at the top of its group (YNAB) and selected for renaming.
- [ ] ~~Row checkboxes for multi-select~~ — decided against for now: YNAB-only (Actual has no category multi-select or combined inspector); revisit if wanted.
- [x] Row density: YNAB rows are taller with ~15px names; ours are dense 13px. Match YNAB's comfortable density by default, keep the compact toggle.
- [x] Register category column shows "Group: Category" (YNAB).

## D. Mobile — rebuild on YNAB's Android app, not Actual mobile

Today: plain lists, tap category → separate page, no editing of categories, no target, no notes, tabs Budget/Accounts/Reports/Schedules/More.

- [x] Tabs: **Budget · Transactions · Accounts · Reports · More** (YNAB: Plan · Spending · Accounts · Reflect; Actual terms). Schedules, payees, rules, tags, bank sync, settings live under More.
- [x] Budget screen: lime **To Budget** bar (beige when zero, red when negative with "Fix"), task cards ("Overspent categories → Cover", "N to budget → Assign"), group headers with "Budgeted / Balance" labels, pills, progress bars (toggle in ⋮).
- [x] Tap a category = **keypad sheet in place** (Auto-assign · Move money · Details) instead of navigating away.
- [x] **Category details** page: Balance card (from last month, budgeted ›, spent › → activity list, balance ›), Target card (automations), Notes field, Rename / Hide / Delete buttons, pin.
- [x] Header actions: month picker, **views filter** (All / Underfunded / Overfunded / Money available), **Edit budget** (pencil) mode: groups as cards with ⊕ add category and ⋮ (rename, hide, delete), New category group, Reorder categories; ⋮ menu (Undo, progress bars, collapse/expand all, hide amounts, settings).
- [x] **Cover overspending** and **Move money** full-screen flows with keypad and the balance toast.
- [x] Transactions tab: all transactions, "Show N uncleared" row, search with chips; long-press → selection mode with bottom bar (Categorize · ⋮ Clear/Flag/Duplicate/Move/Delete).
- [x] Accounts tab: cards per section with type icons, ⊕ in header, Manage bank connections, ⋮ Reorder accounts; register header Working/Cleared/Uncleared, ⋮ (Reconcile, Show reconciled, Edit account).
- [x] Transaction editor: type menu (Payment / Deposit / Transfer) with header colour, grouped field cards, "Discard transaction?" on dirty close, splits screen with Remaining quick-fill.

## Decisions made while applying the audit (2026-12-01)

- The notes-template hint stays (user asked): it sits under YNAB's "How much do you need for X?" prompt in the goal card.
- To Budget keeps Actual's verb: the YNAB "Assign ▾" button is labelled **Budget ▾**, with Auto | Manually tabs; Auto lists Actual's month actions with the total each would budget.
- Desktop filter chips: All · Underfunded · Overfunded · Money available, plus a red "N Overspent" chip first when relevant (YNAB). Snoozed is YNAB-only (Actual has no goal snooze).
- Mobile tabs: Budget · Transactions · Accounts · Reports · More; Schedules moved under More (YNAB keeps 5 tabs). "+ Transaction" on every main tab.
- Mobile keypad sheet: Auto · Move money · Details; Auto = Actual's per-category actions (apply template, last month, 3/6/12-month averages, zero) with amounts. Cover and To Budget are bottom sheets + full-screen pickers rather than YNAB's full-screen flows (same steps, fewer screens).
- Mobile editor: Payment | Deposit | Transfer; Transfer picks the other account and has a direction switch; YNAB's header colours per type. Location suggestions live in the payee picker's "Near you" card.

## Order of work

1. A (remaining bug) + B (flags and warts) — small, removes confusion immediately.
2. C desktop inspector Target card, To Budget Assign, filter chips, add-category affordance, density.
3. D mobile rebuild, screen by screen (budget → category details/keypad → edit mode → transactions tab → accounts → editor).

## Appendix — desktop-client parity gaps: status

Completed in the parity pass of 2026-12-01 (details per item in PROGRESS.md, "AUDIT appendix completion"): Budget, Register, Reports, Schedules, Rules, Payees/tags, Settings, Manager and Global lines.

Still open (deliberately skipped or deferred):

- Global: "Back up now" (`backup-make` cannot run in the browser); "Create test file" (desktop dev-only).
