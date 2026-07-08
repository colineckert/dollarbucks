import type { Chore } from './types';

/** The chore catalog kids pick from. IDs are stable — stored data references them. */
export const CHORES: Chore[] = [
  { id: 'make-bed', name: 'Make my bed', emoji: '🛏️' },
  { id: 'brush-teeth', name: 'Brush my teeth', emoji: '🪥' },
  { id: 'get-dressed', name: 'Get dressed', emoji: '👕' },
  { id: 'feed-pet', name: 'Feed the pet', emoji: '🐶' },
  { id: 'clean-room', name: 'Clean my room', emoji: '🧹' },
  { id: 'pick-up-toys', name: 'Pick up toys', emoji: '🧸' },
  { id: 'set-table', name: 'Set the table', emoji: '🍽️' },
  { id: 'clear-dishes', name: 'Clear the dishes', emoji: '🥣' },
  { id: 'take-out-trash', name: 'Take out trash', emoji: '🗑️' },
  { id: 'water-plants', name: 'Water the plants', emoji: '🪴' },
  { id: 'put-away-laundry', name: 'Put away laundry', emoji: '🧺' },
  { id: 'homework', name: 'Do my homework', emoji: '📚' },
  { id: 'help-dinner', name: 'Help with dinner', emoji: '🍳' },
  { id: 'read-book', name: 'Read a book', emoji: '📖' },
];

export function choreById(id: string): Chore | undefined {
  return CHORES.find((c) => c.id === id);
}

/** Avatar options for kid profiles. */
export const AVATARS = [
  '🦄', '🦖', '🐯', '🐼',
  '🦊', '🐸', '🐙', '🦁',
  '🐵', '🐰', '🐶', '🐱',
  '🦋', '🐢', '🦈', '🚀',
];
