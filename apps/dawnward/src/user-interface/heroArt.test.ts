import {
  artAtHealth, crestArt, DUO_ART, duoArt, HERO_ART, HERO_DAMAGED_ART, HERO_LOOK, heroArtFiles, heroFit, isLowHealth, LOW_HEALTH_FRACTION,
} from './heroArt';

describe('hero art', () => {
  it('moves the rogue\'s shadow under her feet and leaves the others alone', () => {
    expect(heroFit(HERO_ART.rogue).shadowX).toBeLessThan(0);
    expect(heroFit(HERO_ART.sorceress)).toEqual({scale: 1, shadowX: 0, shadowY: 0, shadowWidth: 1, lift: 0});
    expect(heroFit('unknown.webp')).toEqual({scale: 1, shadowX: 0, shadowY: 0, shadowWidth: 1, lift: 0});
  });

  it('fits the damaged art the same as the usual art, since they line up', () => {
    Object.keys(HERO_ART).forEach((id) => {
      expect(heroFit(HERO_DAMAGED_ART[id])).toEqual(heroFit(HERO_ART[id]));
    });
  });

  it('has damaged art for every hero', () => {
    expect(Object.keys(HERO_DAMAGED_ART).sort()).toEqual(Object.keys(HERO_ART).sort());
  });

  it('counts 30% of max health or less as low', () => {
    expect(LOW_HEALTH_FRACTION).toBe(0.3);
    expect(isLowHealth(30, 100)).toBe(true);
    expect(isLowHealth(31, 100)).toBe(false);
    expect(isLowHealth(0, 100)).toBe(true);
    expect(isLowHealth(0, 0)).toBe(false);
  });

  it('shows the damaged art at low health and the usual art otherwise', () => {
    expect(artAtHealth(HERO_ART.rogue, 80, 80)).toBe(HERO_ART.rogue);
    expect(artAtHealth(HERO_ART.rogue, 25, 80)).toBe(HERO_ART.rogue);
    expect(artAtHealth(HERO_ART.rogue, 24, 80)).toBe(HERO_DAMAGED_ART.rogue);
    expect(artAtHealth(HERO_DAMAGED_ART.rogue, 80, 80)).toBe(HERO_ART.rogue);
    expect(artAtHealth('unknown.webp', 1, 80)).toBe('unknown.webp');
  });

  it('grounds each duo partner with their own shadow, measured from their feet', () => {
    expect(heroFit(HERO_ART.oathbound)).toEqual({scale: 1, shadowX: 0, shadowY: 0, shadowWidth: 1, lift: 0});
    DUO_ART.oathbound.forEach((p) => expect(p.shadow).toBeDefined());
  });

  it('draws a duo from both partners, damaged together at low health', () => {
    const [paladin, priestess] = DUO_ART.oathbound;
    expect(duoArt(HERO_ART.oathbound)?.map((p) => p.art)).toEqual([paladin.art, priestess.art]);
    expect(duoArt(artAtHealth(HERO_ART.oathbound, 10, 75))?.map((p) => p.art)).toEqual([paladin.damaged, priestess.damaged]);
    expect(duoArt(HERO_ART.fighter)).toBeUndefined();
  });

  it('lists both partners\' pictures, so both are fetched ahead', () => {
    expect(heroArtFiles('oathbound', 'clean')).toEqual(expect.arrayContaining(DUO_ART.oathbound.map((p) => p.art)));
    expect(heroArtFiles('oathbound', 'damaged')).toEqual(expect.arrayContaining(DUO_ART.oathbound.map((p) => p.damaged)));
    expect(heroArtFiles('rogue', 'damaged')).toEqual([HERO_DAMAGED_ART.rogue]);
  });

  it('gives each partner of a duo their own crest, the first partner by default', () => {
    const [paladin, priestess] = DUO_ART.oathbound;
    expect(crestArt('oathbound')).toMatchObject({art: paladin.art, crest: paladin.crest});
    expect(crestArt('oathbound', 'priestess')).toMatchObject({art: priestess.art, crest: priestess.crest});
    expect(crestArt('rogue')).toEqual({art: HERO_ART.rogue, crest: HERO_LOOK.rogue.crest});
    expect(crestArt('unknown')).toEqual(crestArt('fighter'));
  });
});
