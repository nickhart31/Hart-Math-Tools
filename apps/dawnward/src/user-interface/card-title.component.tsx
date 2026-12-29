import {useLayoutEffect, useRef, useState} from 'react';
import {fitTitle, ITitleFit, TITLE_MAX_SIZE} from './cardTitleFit';

/** Measures text in the title's own font, without touching the page layout. */
function textWidth(element: HTMLElement, text: string, size: number): number {
  const canvas = textWidth.canvas ?? (textWidth.canvas = document.createElement('canvas'));
  const context = canvas.getContext('2d');
  if (!context) { return 0; }
  const style = getComputedStyle(element);
  context.font = `${style.fontWeight} ${size}px ${style.fontFamily}`;
  return context.measureText(text).width;
}
textWidth.canvas = undefined as HTMLCanvasElement | undefined;

/**
 * A card's name, shrunk to fit on one line between the cost and the class gem,
 * and wrapped onto two lines, shrunk to fit them, only when even the smallest one-line size is too wide.
 */
export default function CardTitle({name}: {name: string}) {
  const ref = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState<ITitleFit>({size: TITLE_MAX_SIZE, wrap: false});

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) { return; }
    let live = true;
    const measure = () => {
      // clientWidth is in layout pixels, so the stage's scale doesn't matter
      const style = getComputedStyle(element);
      const available = element.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      if (!live || available <= 0) { return; }
      setFit(fitTitle(name, (text, size) => textWidth(element, text, size), available));
    };
    measure();
    // the game font may still be loading on the first render
    document.fonts?.ready.then(measure);
    return () => { live = false; };
  }, [name]);

  return (
    <div
      ref={ref}
      className={fit.wrap ? 'card-name card-name-wrap' : 'card-name'}
      style={fit.size === TITLE_MAX_SIZE ? undefined : {fontSize: fit.size}}
    >
      {name}
    </div>
  );
}
