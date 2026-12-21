# Travix Trading MBTI: real-trade version

Drop-in replacement for https://gd-afk.github.io/travix-mbti/ (static files, no backend, no build).

- `analyze.js` reads public perp trades from Hyperliquid and Lighter in the visitor's browser and picks the type.
- `data.js` holds the settings. Put the Dec 24 X post link in `campaignPost`. If the site moves, change `quizURL` here, and the links in `index.html` and `r/*/index.html`.

| Letters | Rule |
|---|---|
| E / I | Taker share of volume above 92% = E |
| S / N | BTC, ETH and SOL at 48% of volume or more = S |
| T / F | Average loss up to 1.25x average win, and liquidations at most 5% of closed positions = T |
| J / P | Median holding time of 1.5 hours or more = J |

The cutoffs come from 67 real wallets and live in `CUT` in `analyze.js`.
A wallet needs at least 10 fills and 5 closed positions. It reads up to 2,000 recent fills on Hyperliquid
and 400 per account (first 3 accounts) on Lighter.
