// What the Library Game Hub shows about YOUR game (Hub Contract, rule 1).
// Lab Step 6: replace every CHANGE_ME value with your own.
const pkg = require('../../package.json');

module.exports = {
  slug: 'quiz-climb',
  name: 'QuizClimb',
  team: 'Team4 (3-2)',
  developer: 'bryanaaronmendones',
  description: 'Answer quiz questions to climb through 2D action stages.',
  min_players: 1,               // change to the limits your game is designed for
  max_players: 30,
  version: pkg.version,         // read from package.json, do not edit here
};
