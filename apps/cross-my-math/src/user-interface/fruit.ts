import {Fruit, FRUIT_POINTS} from '../engine/tuning';

/** The color of each one's juice. */
export const JUICE: Record<Fruit, string> = {cherries: '#c01f2b', orange: '#f28a1c', grapes: '#7a3fa0', watermelon: '#e5404b'};

export const FRUIT_NAME: Record<Fruit, string> = {cherries: 'Cherries', orange: 'Orange', grapes: 'Grapes', watermelon: 'Watermelon'};
/** What it's worth, as "+100 points". */
export const fruitWorth = (fruit: Fruit) => `+${FRUIT_POINTS[fruit]} points`;
