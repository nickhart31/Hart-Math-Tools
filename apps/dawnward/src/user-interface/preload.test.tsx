// @vitest-environment jsdom
import {act, cleanup, render} from '@testing-library/react';
import {preloadImages, useImageReady} from './preload';

/** A stand-in for the browser's Image: each picture loads when its test says so. */
class FakeImage {
  static readonly made: FakeImage[] = [];
  static readonly cached = new Set<string>();
  src = '';
  fetchPriority = 'auto';
  private finish = () => undefined as void;
  private refuse = () => undefined as void;
  readonly loaded = new Promise<void>((resolve, reject) => {
    this.finish = resolve;
    this.refuse = () => reject(new Error('broken'));
  });
  constructor() { FakeImage.made.push(this); }
  get complete(): boolean { return FakeImage.cached.has(this.src); }
  decode(): Promise<void> { return this.loaded; }
  arrive(): void { this.finish(); }
  fail(): void { this.refuse(); }
}

const made = (src: string) => FakeImage.made.filter((image) => image.src === src);

function Art({url}: {url: string}) {
  return <img src={url} alt='' className={useImageReady(url) ? 'ready' : 'pending'}/>;
}

describe('preloading pictures', () => {
  beforeEach(() => {
    vi.stubGlobal('Image', FakeImage);
    vi.stubGlobal('requestIdleCallback', (task: () => void) => { task(); return 0; });
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('holds a picture back until it has arrived, then shows it', async () => {
    const {container} = render(<Art url='slow.webp'/>);
    expect(container.querySelector('img')!.className).toBe('pending');
    await act(async () => made('slow.webp')[0].arrive());
    expect(container.querySelector('img')!.className).toBe('ready');
  });

  it('shows a picture the browser already has straight away', () => {
    FakeImage.cached.add('cached.webp');
    const {container} = render(<Art url='cached.webp'/>);
    expect(container.querySelector('img')!.className).toBe('ready');
  });

  it('shows a preloaded picture straight away, and fetches each picture once, at low priority', async () => {
    preloadImages(['ahead.webp', 'ahead.webp']);
    expect(made('ahead.webp')).toHaveLength(1);
    expect(made('ahead.webp')[0].fetchPriority).toBe('low');
    await act(async () => made('ahead.webp')[0].arrive());
    const {container} = render(<Art url='ahead.webp'/>);
    expect(container.querySelector('img')!.className).toBe('ready');
    expect(made('ahead.webp')).toHaveLength(1);
  });

  it('shows a picture that failed to load rather than waiting on it forever', async () => {
    const {container} = render(<Art url='broken.webp'/>);
    await act(async () => made('broken.webp')[0].fail());
    expect(container.querySelector('img')!.className).toBe('ready');
  });
});
