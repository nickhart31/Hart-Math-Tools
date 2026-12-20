// One run through a deck. No DOM here, so the tests can play whole decks.
//
// The deck is dealt from the front. A right card goes to the right pile; a missed card goes to the
// missed pile. When the deck runs out, the missed pile is shuffled into a new deck (the next round),
// until every card has been answered right once.
import { shuffle } from './cards.js';

export function newSession(settings, cardIds, rng = Math.random, now = Date.now()) {
  return {
    settings,
    total: cardIds.length,
    round: 1,
    deck: shuffle(cardIds, rng),
    right: [],
    missed: [],
    answers: 0,
    correct: 0,
    streak: 0,
    bestStreak: 0,
    misses: {}, // card id -> times missed
    startedAt: now,
    finishedAt: null,
  };
}

export function currentCardId(session) {
  return session.deck[0] ?? null;
}

export function isDone(session) {
  return session.deck.length === 0 && session.missed.length === 0;
}

// Records an answer to the card on top of the deck and returns the new session (the old one is
// left as it was). Starts the next round when the deck runs out.
export function answer(session, isRight, rng = Math.random, now = Date.now()) {
  if (isDone(session)) return session;
  const s = structuredClone(session);
  const id = s.deck.shift();
  s.answers += 1;
  if (isRight) {
    s.correct += 1;
    s.streak += 1;
    s.bestStreak = Math.max(s.bestStreak, s.streak);
    s.right.push(id);
  } else {
    s.streak = 0;
    s.misses[id] = (s.misses[id] || 0) + 1;
    s.missed.push(id);
  }
  if (s.deck.length === 0 && s.missed.length > 0) {
    s.round += 1;
    s.deck = shuffle(s.missed, rng);
    s.missed = [];
  }
  if (isDone(s)) s.finishedAt = now;
  return s;
}

export function stats(session) {
  const { answers, correct, total, misses } = session;
  return {
    answered: answers,
    left: session.deck.length + session.missed.length,
    done: total - session.deck.length - session.missed.length,
    accuracy: answers ? Math.round((correct / answers) * 100) : null,
    firstTry: total - Object.keys(misses).length,
    firstTryPct: total ? Math.round(((total - Object.keys(misses).length) / total) * 100) : null,
    streak: session.streak,
    bestStreak: session.bestStreak,
    round: session.round,
  };
}

// The cards missed at least once, most missed first, for the end-of-deck summary.
export function missedList(session) {
  return Object.entries(session.misses)
    .sort((a, b) => b[1] - a[1])
    .map(([id, times]) => ({ id, times }));
}

// Checks a saved session before it is resumed: every card id must be known and the counts must add up.
export function isValidSession(raw, knownId) {
  if (!raw || typeof raw !== 'object') return false;
  const lists = [raw.deck, raw.right, raw.missed];
  if (!lists.every(Array.isArray)) return false;
  const ids = lists.flat();
  if (!ids.every((id) => typeof id === 'string' && knownId(id))) return false;
  if (ids.length !== raw.total || new Set(ids).size !== ids.length) return false;
  return ['answers', 'correct', 'streak', 'bestStreak', 'round'].every((k) => Number.isInteger(raw[k]) && raw[k] >= 0)
    && raw.misses && typeof raw.misses === 'object';
}
