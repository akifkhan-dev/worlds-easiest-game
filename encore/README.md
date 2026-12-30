# Encore

[Play Encore](https://akifkhan-dev.github.io/worlds-easiest-game/encore/)

Open Revenge Mode on the title screen. Start with Space or the button, then fire once per pass when the narrator enters the stripes. Three catches trigger overtime. Four or five win outright. The original Last Laugh, long campaign and online play remain available.

Rage stats displays a local map of hits per trap for Last Laugh, starting with your first Encore run. Encore imports the original save once and writes only to its own browser storage key. Multiplayer and daily scores use the existing game server. After finishing, choose Rematch to meet other finishers in a fresh private room on the same course. The first person to request a rematch hosts.

Settings → Narrator voice offers the original studio track or one local English speech voice for the full script on compatible devices. Voice availability and quality vary. If a selected voice disappears, the game keeps captions until another voice is selected.

Serve from the repository root so the shared course and audio assets are available. Run node encore/test.cjs from that directory. The rematch migration has already been applied. Run rematch-test.sql in a transaction and roll it back after testing.
