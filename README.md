# Taman Senja

[![Make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/Urdemonlord/gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/Urdemonlord/gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

**Taman Senja** is an original 2D canvas gardening game for the
[best gardening game](https://make.fun/bounty/best-gardening-game-20261201-2200)
bounty on make.fun. You are Mira, keeper of a dusk garden on the shore of Danau
Kaca. Spring lasts 14 days: plant seeds in 12 named beds, water them with your
can, shoo away snails, and harvest and sell enough to reach 600 coins before
the season ends.

- Five crops on different schedules (lettuce 2 days to pumpkin 7), each with a
  favoured pekan of the season that grows it a day faster.
- Water and soil carry between days; rain waters every bed for free.
- Compost boosts a harvest by 50%, bees pay honey on sunflowers, snails wither
  a crop left alone for two days.
- A season calendar with weather, a seed shop, a harvest basket, and a garden
  log, all in a 280px side panel beside the beds.

Play it: `node serve.ts`, then open http://localhost:8080. No build step, no
network request, plain static files under `game/`. Mouse to plant, water and
harvest; keys 1-5 pick seeds, W watering can, C compost, H harvest, R refill
at the pond, Space ends the day.
