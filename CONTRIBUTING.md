# Working on Cyber-Jev-Bench

For evaluation requests, see [Model evaluations](submissions/README.md). For a bug, include the track, language, browser or Python version, the steps to reproduce it and the expected result. A model name and aggregate values are enough for a ranking issue.

## Changes to code or documentation

1. Keep the change focused. Update both languages when changing visible text.
2. Run `python3 -m unittest discover -s tests` and follow the [build checks](docs/RELEASE.md) for both formats.
3. For scoring changes, explain the intended behavior with synthetic numbers. For interface changes, check Text and Vision in both languages.
4. Inspect the files to be shared. Keep evaluation material, individual responses, private URLs, credentials and local output out of commits, screenshots and logs.

Maintainers publish approved aggregate snapshots separately. A code change or a local scoring run cannot assign a leaderboard rank.

See the [legal disclaimer](LEGAL.md) and [third-party notices](THIRD-PARTY-NOTICES.md).
