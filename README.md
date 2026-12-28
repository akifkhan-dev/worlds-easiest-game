# The World's Easiest Game

[Play in a browser](https://akifkhan-dev.github.io/worlds-easiest-game/)

Pick a runner and difficulty. Move with A/D or the arrow keys. Hold Space, W or Up for a full jump, tap for a short hop. R retries the current checkpoint. Escape pauses. Touch buttons appear on small screens and touch devices.

Green flags save campaign progress on this browser. Traps stay put after a death. The one that caught you becomes harmless on your next attempt. Watch the floor just beyond it. Daily challenges and shared races run separately. Difficulty changes restart the current section. Your medals, stats and campaign times stay on this device. The main campaign has multiple endings.

Open Settings to practise any boss or pick an unlocked death animation. Personal difficulty unlocks after three rooms or twenty deaths. It picks extra hazards using the obstacle types you have struggled with on this browser. The narrator remembers the last forty lines and reacts to jumping, waiting, streaks and returning players.

Serve the repository as static files, keeping course.js, quips.mp3 and victory.mp3 beside index.html. Run node smoke.cjs to check the course generator, simulation and campaign state. No install required. Daily scores and challenge codes use unverified times.

Use Pause → Recordings to investigate the broken signs. The tapes are written transcripts. Optional routes and their endings do not require a network connection.

Rage stats → Rage certificate makes a 1080×1920 PNG with a QR link to the current daily. Times & replay → Failure clip renders the last five seconds of a failure with a freeze frame, locally and without audio. Export requires canvas recording support. The browser chooses the video format. Use Download where file sharing is unavailable.

Daily → Global scores shows the fastest 25 times for the UTC day. Complete all three daily rooms to opt in. Only posting sends a nickname, best tick count, day and a random browser ID to the dedicated project. The public results contain only names and times. Reload after midnight UTC. The SQL migration in leaderboard.sql is already applied to the hosted project. It limits submissions to plausible times and keeps the fastest per browser ID. This is a casual board, with no authoritative run validation.

Online → Quick match pairs runners automatically. For 2–6 people choose Private room, copy the invite, then have friends use Join race or Watch. A private host starts the countdown. Q or Jam slows the leading eligible rival for three seconds on the ground. Cooldown is 18 seconds. Standings and spectators show progress, deaths and placements updated about once a second. Menus do not pause the server clock. Finish order is based on arrival at the server. Results are casual and client-reported. Room codes expire after two hours. The arena.sql migration runs on the same dedicated project as daily scores.

Spoken reactions use only quips.mp3 (48 lines at 1.08×). Voice off gives text reactions from the full script. Both keep a 40-line exclusion window.

## Last Laugh

[Play the three-flag round](https://akifkhan-dev.github.io/worlds-easiest-game/#last-laugh) in a browser with a keyboard or touchscreen. Pick an avatar and press Play Last Laugh. Each trap changes after it catches you once. If it catches you again, it becomes a safe mint tile for that round. Gold seals survive retries. Chase a faster time, try a clean run or collect all three seals. Play again resets the traps. Long campaign opens the original adventure with its own progress and difficulty.
