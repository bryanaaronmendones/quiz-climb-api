jest.mock('../../src/repositories/results.repository', () => ({
  findFinishedGamePlayers: jest.fn(),
}));

const resultsRepository = require('../../src/repositories/results.repository');
const resultsService = require('../../src/services/results.service');

describe('finished game results', () => {
  beforeEach(() => jest.resetAllMocks());

  test('returns an empty list when there are no finished games', async () => {
    resultsRepository.findFinishedGamePlayers.mockResolvedValue([]);
    await expect(resultsService.listFinishedGames(null)).resolves.toEqual([]);
  });

  test('groups player rows, sorts games, and builds a tied podium', async () => {
    resultsRepository.findFinishedGamePlayers.mockResolvedValue([
      { session_code: '222222', started_at: null, ended_at: '2026-12-04T10:00:00Z', school_id: '2099-0001', nickname: 'Mina', score: 900, completed: true },
      { session_code: '222222', started_at: null, ended_at: '2026-12-04T10:00:00Z', school_id: '2099-0002', nickname: 'Noah', score: 900, completed: true },
      { session_code: '111111', started_at: '2026-12-04T08:00:00Z', ended_at: '2026-12-04T09:00:00Z', school_id: '2099-0003', nickname: 'Ira', score: 500, completed: false },
    ]);

    const games = await resultsService.listFinishedGames(new Date('2026-12-04T00:00:00Z'));
    expect(resultsRepository.findFinishedGamePlayers).toHaveBeenCalledWith(new Date('2026-12-04T00:00:00Z'));
    expect(games.map((game) => game.session_code)).toEqual(['111111', '222222']);
    expect(games[0].players[0].rank).toBeNull();
    expect(games[1].podium.map((player) => player.rank)).toEqual([1, 1]);
  });

  test('rankPlayers leaves incomplete players unranked', () => {
    const players = resultsService.rankPlayers([
      { nickname: 'Ari', score: 500, completed: false },
      { nickname: 'Bo', score: 100, completed: true },
    ]);
    expect(players.find((player) => player.nickname === 'Ari').rank).toBeNull();
    expect(players.find((player) => player.nickname === 'Bo').rank).toBe(1);
  });
});
