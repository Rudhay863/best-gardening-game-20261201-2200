# Meadowbrook Garden

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/Rudhay863/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/Rudhay863/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

A tiny original gardening game, built for make.fun's ["Make the best gardening game" bounty](https://make.fun/bounty/best-gardening-game-20261201-2200) ($100 in USDC, top 50 entries share the prize).

## Play it

Serve `game/` with any static server — or run `node serve.ts` and open http://localhost:8080. No build step, no network requests: `game/index.html` opens in a desktop browser and plays.

## How it plays

Plant seeds in twelve garden beds, water them with the watering can, and watch them grow through four stages — seed, sprout, growing, ripe. Harvest ripe crops into your inventory, sell them for coins, and buy more seeds at the shop. Four crops pay off on different schedules: Dew Lettuce is ready in a day, Sunberry in two, Ember Pepper in four, Moonmelon in six. Rain waters every bed for free, and each crop grows twice as fast in its favourite season, so the season calendar on screen is a real choice, not decoration. End the day to grow what you watered; finish a full year of four seasons for a year-end summary and a fresh start.

- **Mouse:** click a bed to use the tool in hand.
- **Keyboard:** 1–4 pick a seed, W watering can, P seeds, H harvest basket, arrows move between beds, Enter uses the tool, S sells the harvest, Space ends the day.

## Made with

Plain HTML, CSS and ES modules — no libraries, no assets to download. The garden art is drawn with canvas primitives, so the whole game is a handful of readable files under `game/src/`, one job each.

## Referral

Built on make.fun — try it yourself: https://make.fun/r/xk7vph3j
