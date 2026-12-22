'use strict';

const harbors = [
  {
    name: 'First light',
    note: 'A mail boat is waiting on the north pier.',
    size: 5,
    lanterns: [[3, 0, 1, 'cyan']],
    boats: [[0, 2, 'cyan']],
    mirrors: [[3, 2, 1]],
    rocks: [[0, 0], [0, 4], [2, 4], [4, 1]],
  },
  {
    name: 'The long pier',
    note: 'Carry the signal around the shoal to reach the outer pier.',
    size: 5,
    lanterns: [[4, 0, 0, 'cyan']],
    boats: [[0, 4, 'cyan']],
    mirrors: [[1, 0, 1], [1, 3, 0], [0, 3, 0], [3, 2, 1]],
    rocks: [[0, 0], [0, 1], [2, 2], [3, 4], [4, 3]],
  },
  {
    name: 'Crossing tide',
    note: 'Two boats share this channel. Their signals can cross over open water.',
    size: 5,
    lanterns: [[4, 1, 0, 'cyan'], [2, 0, 1, 'gold']],
    boats: [[0, 3, 'cyan'], [4, 4, 'gold']],
    mirrors: [[1, 1, 1], [1, 3, 0], [2, 4, 0], [3, 2, 1]],
    rocks: [[0, 0], [0, 4], [3, 0], [4, 2]],
  },
  {
    name: 'Breakwater',
    note: 'The boats trade sides on a narrow bend through the rocks.',
    size: 6,
    lanterns: [[5, 0, 1, 'cyan'], [0, 3, 2, 'gold']],
    boats: [[0, 5, 'cyan'], [5, 5, 'gold']],
    mirrors: [[5, 2, 1], [2, 2, 1], [2, 5, 0], [4, 3, 0], [4, 5, 1], [1, 0, 0], [2, 0, 1]],
    rocks: [[0, 0], [0, 2], [1, 4], [3, 0], [3, 4], [5, 3]],
  },
  {
    name: 'Last dispatch',
    note: 'Route the last two lanterns before the harbor closes for the night.',
    size: 6,
    lanterns: [[0, 0, 2, 'cyan'], [5, 5, 3, 'gold']],
    boats: [[0, 5, 'cyan'], [5, 0, 'gold']],
    mirrors: [[3, 0, 1], [3, 2, 0], [1, 2, 1], [1, 5, 0],
      [5, 4, 0], [2, 4, 1], [2, 1, 0], [5, 1, 1], [0, 4, 0]],
    rocks: [[0, 1], [1, 1], [4, 2], [2, 5], [4, 0], [4, 5]],
  },
];

const vectors = [[-1, 0], [0, 1], [1, 0], [0, -1]];
const reflection = [[1, 0, 3, 2], [3, 2, 1, 0]];
const keyOf = (row, column) => row + ',' + column;

function makeBoard(level) {
  return new Map([
    ...level.lanterns.map(([row, column, direction, color]) =>
      [keyOf(row, column), { type: 'lantern', direction, color }]),
    ...level.boats.map(([row, column, color]) =>
      [keyOf(row, column), { type: 'boat', color }]),
    ...level.mirrors.map(([row, column, angle]) =>
      [keyOf(row, column), { type: 'mirror', angle }]),
    ...level.rocks.map(([row, column]) => [keyOf(row, column), { type: 'rock' }]),
  ]);
}

function trace(level, board, [startRow, startColumn, direction, color]) {
  let row = startRow;
  let column = startColumn;
  const points = [[row, column]];
  const visited = new Set();
  while (true) {
    const [dy, dx] = vectors[direction];
    row += dy;
    column += dx;
    if (row < 0 || column < 0 || row >= level.size || column >= level.size) {
      points.push([row - dy / 2, column - dx / 2]);
      return { color, arrived: false, points };
    }
    points.push([row, column]);
    const tile = board.get(keyOf(row, column));
    if (tile?.type === 'boat') return { color, arrived: tile.color === color, points };
    if (tile?.type === 'rock' || tile?.type === 'lantern') {
      return { color, arrived: false, points };
    }
    const state = row + ',' + column + ',' + direction;
    if (visited.has(state)) return { color, arrived: false, points };
    visited.add(state);
    if (tile?.type === 'mirror') direction = reflection[tile.angle][direction];
  }
}

if (typeof module !== 'undefined') module.exports = { harbors, makeBoard, trace, keyOf };
