import {BOUNTIES} from '../engine/data/Bounties';
import {HEROES} from '../engine/data/Heroes';
import {NodeType} from '../engine/run/IRun';
import {huntingBounty} from '../engine/run/testRuns';
import {BACKGROUND_ART} from './battleBackgrounds';
import {enemyArt, ENEMY_ART} from './enemyArt';
import {BOUNTY_ART} from './goldArt';
import {HERO_ART, HERO_DAMAGED_ART} from './heroArt';
import {bountyArt, bountyMusic, MENU_ART} from './runAssets';
import {shopkeeper} from './shopkeepers';

describe('what to fetch ahead', () => {
  it('fetches every hero for hero select from the menus', () => {
    Object.values(HERO_ART).forEach((art) => expect(MENU_ART).toContain(art));
  });

  BOUNTIES.forEach((bounty) => {
    describe(`once the ${bounty.id} bounty is picked`, () => {
      const hero = HEROES[1];
      const run = huntingBounty(7, bounty.id, hero);
      const map = run.map!;
      const art = bountyArt(map, bounty, hero.id);

      it('fetches every place on its map, its shop and camp included', () => {
        const places = map.floors.flat().map((node) => node.background).filter((id): id is string => !!id);
        expect(places.length).toBeGreaterThan(0);
        places.forEach((id) => expect(art).toContain(BACKGROUND_ART[id]));
        const types = map.floors.flat().filter((node) => node.background).map((node) => node.type);
        expect(types).toEqual(expect.arrayContaining([NodeType.SHOP, NodeType.REST]));
      });

      it('fetches its shopkeeper', () => {
        const shop = map.floors.flat().find((node) => node.type === NodeType.SHOP)!;
        expect(art).toContain(shopkeeper(shop.background)!.art);
      });

      it('fetches its boss and elites, the everyday enemies and the ones the boss summons', () => {
        [bounty.boss, ...bounty.elites].forEach((fight) => expect(art).toContain(enemyArt(fight.enemies[0].name)));
        expect(art).toContain(ENEMY_ART.raider);
        expect(art).toContain(ENEMY_ART.cogwisp);
        bounty.fights!.forEach((fight) => fight.enemies.forEach((enemy) => expect(art).toContain(enemyArt(enemy.name))));
      });

      it("fetches the hero's beaten-up look and the payout, once each", () => {
        expect(art).toContain(HERO_DAMAGED_ART[hero.id]);
        expect(art).toContain(BOUNTY_ART);
        expect(new Set(art).size).toBe(art.length);
        art.forEach((url) => expect(url).toEqual(expect.any(String)));
      });

      it('leaves out the other bounties\' bosses', () => {
        BOUNTIES.filter((other) => other !== bounty).forEach((other) => {
          expect(art).not.toContain(enemyArt(other.boss.enemies[0].name));
        });
      });

      it('fetches its own battle music and the everyday tracks', () => {
        const music = bountyMusic(bounty);
        expect(music).toEqual(expect.arrayContaining(['heartfelt', 'hope', 'theme-b']));
        if (bounty.music?.elite) { expect(music).toContain(bounty.music.elite); }
        if (bounty.music?.boss) { expect(music).toContain(bounty.music.boss); }
      });
    });
  });
});
