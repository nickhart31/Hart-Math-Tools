# Music credits

Every track is from [OpenGameArt](https://opengameart.org) and dedicated to
the public domain under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).
CC0 needs no credit, but the composers deserve it, so here it is.

Which battle track plays where is data: each everyday battle plays one of `EVERYDAY_BATTLE_MUSIC`
(in `src/engine/data/Music.ts`), picked by the battle's seed,
and each bounty names its elite and boss music in `src/engine/data/Bounties.ts`.
The credits panel groups them the same way.

## Menus and map

| File | Plays on | Track | Composer | License |
| --- | --- | --- | --- | --- |
| `menu-calm-town.mp3` | Title, save slots, new game | [Calming RPG Town Theme](https://opengameart.org/content/calming-rpg-town-theme) | Destin715 | CC0 1.0 |
| `map-grasslands.mp3` | Map, rewards, rest, end of run | [Fantasy - Grasslands](https://opengameart.org/content/fantasy-grasslands) | Doge | CC0 1.0 |

## Battles

| File | Plays on | Track | Composer | License |
| --- | --- | --- | --- | --- |
| `battle-heartfelt.mp3` | Everyday battles | [Heartfelt Battle (loopable fantasy strings, piano and horn)](https://opengameart.org/content/heartfelt-battle-loopable-fantasy-stringspianohorn), loop section | request | CC0 1.0 |
| `battle-hope.mp3` | Everyday battles | [Hope (Orchestral battle music)](https://opengameart.org/content/hopeorchestral-battle-music) | MintoDog | CC0 1.0 |
| `battle-theme-b.mp3` | Everyday battles | [Battle Theme B for RPG](https://opengameart.org/content/battle-theme-b-for-rpg) | cynicmusic | CC0 1.0 |

## The Overlord

| File | Plays on | Track | Composer | License |
| --- | --- | --- | --- | --- |
| `battle-call-to-war.mp3` | Elite (The Warlord) | [Call to War](https://opengameart.org/content/call-to-war) | Umplix | CC0 1.0 |
| `battle-army-of-darkness.mp3` | Boss | [Army of Darkness (Castle)](https://opengameart.org/content/army-of-darkness-castle) | KarateStudios | CC0 1.0 |

## The Bog Witch

| File | Plays on | Track | Composer | License |
| --- | --- | --- | --- | --- |
| `battle-witch-kesiah.mp3` | Elite (The Mire Troll) | [Witch Kesiah](https://opengameart.org/content/witch-kesiah) | ShggothSlave | CC0 1.0 |
| `battle-evil-battle.mp3` | Boss | [Evil Battle](https://opengameart.org/content/evil-battle) | KarateStudios | CC0 1.0 |

## The Frost Giant

| File | Plays on | Track | Composer | License |
| --- | --- | --- | --- | --- |
| `battle-relic-under-the-ice.mp3` | Elite (The Ice Wraith) | [The Relic Under the Ice](https://opengameart.org/content/the-relic-under-the-ice) | Umplix | CC0 1.0 |
| `battle-winter-courtyard.mp3` | Boss | [Winter Courtyard Battle](https://opengameart.org/content/winter-courtyard-battle) (the "wacky wicked" revamp) | Bobjt | CC0 1.0 |

## The Drowned Captain

| File | Plays on | Track | Composer | License |
| --- | --- | --- | --- | --- |
| `battle-dark-eyes-of-the-ocean.mp3` | Elite (The Siren) | [Eyes of the Ocean](https://opengameart.org/content/eyes-of-the-ocean) (the dark version) | Tsorthan Grove | CC0 1.0 |
| `battle-pirates-orchestra.mp3` | Boss | [Pirate's Orchestra](https://opengameart.org/content/pirates-orchestra-208) | Dizzy Crow | CC0 1.0 |

## The Clockwork Tyrant

| File | Plays on | Track | Composer | License |
| --- | --- | --- | --- | --- |
| `battle-mechanical-golem.mp3` | Elite (The Iron Golem) | [Mechanical Golem](https://opengameart.org/content/mechanical-golem) | Umplix | CC0 1.0 |
| `battle-a-clockwork.mp3` | Boss | [A Clockwork](https://opengameart.org/content/a-clockwork) | skrjablin | CC0 1.0 |

## The Tomb King

| File | Plays on | Track | Composer | License |
| --- | --- | --- | --- | --- |
| `battle-negev-fight.mp3` | Elite (The Sand Wyrm) | [Desert calmness and fighting (orchestral)](https://opengameart.org/content/desert-calmness-and-fighting-orchestral-141), the fight loop | Dizzy Crow | CC0 1.0 |
| `battle-osiris-tomb.mp3` | Boss | [Osiris Tomb](https://opengameart.org/content/osiris-tomb), the loop | Bobjt | CC0 1.0 |

The six tracks above are placeholders, picked by name and mood to be reviewed in play.

## Changes made here

- Re-encoded to MP3 (LAME VBR, about 100 kbps, 44.1 kHz stereo), which every browser plays, to keep the files small.
- Loudness matched to about -21 LUFS so no track jumps out over another.
- The town theme's 1.7 s and the grasslands track's 6.8 s of trailing silence trimmed off, with a short fade, so they loop without a long gap.
- Likewise the silence after the last note's ring-out trimmed off Call to War (from 75.5 s), Army of Darkness (from 65.8 s), Witch Kesiah (from 250.9 s) and Battle Theme B (from 65.7 s), each with a 0.3 s fade.
- The six newest tracks are loudness matched with a two-pass measurement, and none had trailing silence to trim.
- The heartfelt battle track is the composer's own loop section, and Hope, Evil Battle, The Relic Under the Ice and Winter Courtyard Battle loop as they are: each is unchanged apart from the re-encode.

## Where the files came from

OpenGameArt itself was unreachable from the build machine, so the files were taken
from the zuujis-cc0 OpenGameArt CC0 mirrors on GitHub, and their SHA-256 hashes
checked against each mirror's manifest:

| Original file | Mirror | SHA-256 |
| --- | --- | --- |
| `CalmTownTheme_0.mp3` | [opengameart-music](https://github.com/zuujis-cc0/opengameart-music) | `52920d544a144a6a90c59e44a7601bdd265322aad3eb78aebb9d3eecf47935ac` |
| `game_-_grassland.mp3` | [opengameart-music](https://github.com/zuujis-cc0/opengameart-music) | `0af1cfe88db2ff38927753a9f8a8e4f2c1533bad0ff6cd5283748ddd59a4ae35` |
| `heartfelt-battle_loop.ogg` | [opengameart-music](https://github.com/zuujis-cc0/opengameart-music) | `fbe7e37515e0e17a0c3b46df7c5c2977cd1b607e70d6f9494b09f1795a3ae4d3` |
| `hope_orchestral_battle_music_bpm165.flac` | [opengameart-music-18](https://github.com/zuujis-cc0/opengameart-music-18) | `5da6876e90fb07cd6e7a28fb03b436bbd1ada4d24b9f6cf6284a2104063c4cc3` |
| `battleThemeB.mp3` | [opengameart-music-67](https://github.com/zuujis-cc0/opengameart-music-67) | `8476ce29692d8d317a7d79628af967448ec09d9f66efe692a597336c5cea2629` |
| `call_to_war.wav` | [opengameart-music-30](https://github.com/zuujis-cc0/opengameart-music-30) | `59279450b7145f13c008288d2bbffa955c59ad90e881de837812f696f69bfc32` |
| `Army of Darkness (Dark Castle).flac` | [opengameart-music-62](https://github.com/zuujis-cc0/opengameart-music-62) | `fefee3a210852d173c2f6935c357a192fb030a35fd6b5bace1c0ae2d2d1e36d5` |
| `witch_kesiah_0.mp3` | [opengameart-music-10](https://github.com/zuujis-cc0/opengameart-music-10) | `8cfdf8e77fbafc19378ffc2c2caa03d406afda9694ac2b805238524a149f8ebf` |
| `Battle- Reborn.flac` | [opengameart-music-63](https://github.com/zuujis-cc0/opengameart-music-63) | `e1d97238fe5883f71ed909b4ab200b430a433da3dced7c9cb42046015d41ba4b` |
| `the_relic_under_the_ice_0.wav` | [opengameart-music-44](https://github.com/zuujis-cc0/opengameart-music-44) | `fb550d892a3833ebfca01781cc2d62afa05c01200e206cbea185f9d66943db5d` |
| `winter_courtyard_boss_battle_wacky_wicked_revamp_0.mp3` | [opengameart-music-72](https://github.com/zuujis-cc0/opengameart-music-72) | `bade3eb9843ea229855ff26ff9b88fe29c0b3d13821e4b8a000b5ac7ee64f4f5` |
| `dark_eyes_of_the_ocean_0.flac` | [opengameart-music-16](https://github.com/zuujis-cc0/opengameart-music-16) | `cb098578ffb42116507b778073e9a800ba33b90ca29dc3ffaed1b763491004db` |
| `Pirate's Orchestra.mp3` | [opengameart-music-71](https://github.com/zuujis-cc0/opengameart-music-71) | `e6bd0af9ad578465e5af715d94763fcb49d05d541feb2b53971049daa97d3948` |
| `mechanical_golem.wav` | [opengameart-music-20](https://github.com/zuujis-cc0/opengameart-music-20) | `e02f2a93f9589dcf8cb97c56326f9bc9160080c0c14aae5cbdcc03166f51118a` |
| `a_clockwork.ogg` | [opengameart-music-72](https://github.com/zuujis-cc0/opengameart-music-72) | `59465d8bb06dbdeb1bff412725fea73fcab74932a38910a67834865084e0385d` |
| `Negev Fight Loop.wav` | [opengameart-music-68](https://github.com/zuujis-cc0/opengameart-music-68) | `d28f3959e834eb6176a5b0d58832cbac5490cde26df244049a820f203b46eaf1` |
| `osiris_tomb_3-1_loop.mp3` | [opengameart-music-6](https://github.com/zuujis-cc0/opengameart-music-6) | `48c132eec3c73ff5ebc6e4f3757a189446ee7d67731766c80cfdf4ed5a3a7228` |
