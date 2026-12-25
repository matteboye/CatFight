# Cat Fight

A brawler for Meta Quest, phones and computers. Finley, Moss, Zag, Zig and Luna fight in little toy-box arenas. Raise their %, then knock them off the edge.

Open the site in the headset's browser and press **Step into VR**.

- `js/cats-data.js`: each cat's strength, speed, weight and move names. The easiest place to tweak things
- `js/sim.js`: the fight itself, with moves, items, hazards and the Baron
- `js/ai.js`: how the computer cats think
- `js/arena.js`: what you can stand on, and when hazards happen
- `js/stages.js`: how each stage looks
- `js/catview.js`: the cats' eyes, whiskers and every pose
- `js/show.js`: sparks, words, items and the Baron's body
- `js/main.js`: menus, matches, the ladder, online games and screen controls
- `js/vr.js`: everything for the headset
- `js/ui.js`: menus and the scoreboard, on screen and in the headset
- `js/net.js`, `js/relay.js`: playing with friends
- `js/sound.js`: meows, thumps and music, all made live
- `js/cats-model.js`: the sculpted cats, packed as text

Crowns and settings are saved on each device.

## Playing with friends

One player hosts and reads out a four-digit code. There is no game server: devices connect directly to each other, which means players' devices can see each other's internet address. If a network blocks that, encrypted messages go through a free public relay instead. The host's device runs the fight.

Uses three.js (MIT), trystero (MIT), and the Titan One and Nunito fonts (OFL). Licences sit beside each one.
