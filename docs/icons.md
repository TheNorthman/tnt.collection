# Game icons used in TNT tooltips

One place in code: `src/shared/icons.js` (`icon(name, title)`). All addresses are relative to the game server and were checked to exist on 2026-12-18 (s32-dk). Hover shows the word; if the picture does not load, the short word replaces it.

| name | address (under `/cdn/all/both/`) | used for |
|---|---|---|
| gold | resources/icon_gold.png | gold, income, net |
| upkeep | resources/icon_upkeep.png | upkeep (gold + hourglass) |
| ambrosia | resources/icon_ambrosia_small.png | ambrosia (7x10, tiny) |
| population | resources/icon_population.png | inhabitants (three people) |
| citizen | resources/icon_citizen.png | free citizens (one person) |
| scientist | characters/scientist.png | scientists |
| garrisonLand / garrisonSea | advisors/military/bang_soldier.png / bang_ship.png | garrison limits |
| priest | characters/templer.png (from the temple CSS .priests, shown 18px high) | priests |
| warehouse | buildings/y100/warehouse.png (building picture, 18px high) | warehouse bar of the resource tooltip |
| research | resources/icon_research.png | research points (light bulb) |
| safe | //gf2.geo.gfsrv.net/cdnd8/4ff1b6cc9c251b3b07385d7dba64bc.png (game CDN, not under /cdn/all/both/; from Ronny, title "100% increased theft security") | Safe/Lootable bar |
| actionPoints | resources/icon_actionpoints.png | action points |
| time | resources/icon_time.png | time left / to full (hourglass) |
| ship | https://gf3.geo.gfsrv.net/cdne6/dae19f5400587672a3198c7094c05f.png | transporter (merchant ship), the game's own picture, from Ronny 2026-12-22 |
| freighter | https://gf3.geo.gfsrv.net/cdn81/01887ed2afbd67b07de9561b5e202d.png | freighter, the game's own picture, from Ronny 2026-12-22 |
| happy | smilies/happy.png | satisfaction (the game's smiley, as in the Happiness column) |

Resource icons (wood, wine, marble, crystal, sulphur) come from `dataCollector.getIcon`. Names that were probed and do not exist: icon_happy, icon_satisfaction, icon_corruption, icon_growth, icon_ambrosia, icon_scientists. Satisfaction/happiness needs the game's CSS to find its sprite.
| (replaced) | layout/btn_freighters.png and btn_ship2.jpg sprites | were used for the Workshop tooltip; now the two pictures above |
| merchant ship (Workshop tooltip) | layout/btn_ship2.jpg (same sprite layout as btn_freighters.png) | merchant ship |
| tavern | buildings/y100/tavern.png | Tavern frame (satisfaction from the Tavern level) |
| round arrows (battle view) | interface/btn_min.png (previous), interface/btn_max.png (next), 24x24, the game CSS classes page_prev / page_next (Ronny pasted them 2026-12-23) | Intelligence Center battle view |

- `layout/icon-palm.png`: vacation marker of the island view (`.city.vacation .city_state_icon`, 16x16). TNT shows it before the name of a player on vacation (dev.126). The game marks an inactive player's town with the text "(i)" after the name (class `inactive`, hover "The player is currently inactive"); TNT uses a chip with an "I".
