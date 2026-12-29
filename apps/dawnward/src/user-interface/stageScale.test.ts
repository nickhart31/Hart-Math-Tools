import {fitStage} from './stageScale';

describe('fitStage', () => {
  it('fills a 16:9 window exactly', () => {
    expect(fitStage(1920, 1080)).toEqual({left: 0, scale: 1.2, top: 0});
  });

  it('letterboxes a tall window, centering vertically', () => {
    expect(fitStage(800, 900)).toEqual({left: 0, scale: 0.5, top: 225});
  });

  it('pillarboxes a wide window, centering horizontally', () => {
    expect(fitStage(2000, 450)).toEqual({left: 600, scale: 0.5, top: 0});
  });
});
