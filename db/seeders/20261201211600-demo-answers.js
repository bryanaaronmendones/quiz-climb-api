'use strict';

const JOIN_CODE = '482731';
const SET_TITLE = 'QuizClimb Demo: Starter Questions';
const COMPLETED_PLAYERS = ['Peak One', 'Peak Two', 'Trail Three'];

module.exports = {
  async up(queryInterface, Sequelize) {
    const sessions = await queryInterface.sequelize.query(
      'SELECT session_id FROM game_sessions WHERE join_code = :joinCode',
      { type: Sequelize.QueryTypes.SELECT, replacements: { joinCode: JOIN_CODE } }
    );
    const questions = await queryInterface.sequelize.query(
      `SELECT q.question_id, q.position
         FROM questions q
         JOIN question_sets s ON s.question_set_id = q.question_set_id
        WHERE s.title = :title
        ORDER BY q.position`,
      { type: Sequelize.QueryTypes.SELECT, replacements: { title: SET_TITLE } }
    );
    if (!sessions[0] || questions.length !== 5) {
      throw new Error('Demo session or questions are missing; run their seeders first.');
    }

    const players = await queryInterface.sequelize.query(
      'SELECT player_id, nickname FROM players WHERE session_id = :sessionId',
      { type: Sequelize.QueryTypes.SELECT, replacements: { sessionId: sessions[0].session_id } }
    );
    const choices = await queryInterface.sequelize.query(
      `SELECT c.choice_id, c.question_id, c.position, c.is_correct
         FROM choices c
         JOIN questions q ON q.question_id = c.question_id
         JOIN question_sets s ON s.question_set_id = q.question_set_id
        WHERE s.title = :title
        ORDER BY q.position, c.position`,
      { type: Sequelize.QueryTypes.SELECT, replacements: { title: SET_TITLE } }
    );

    const playerByNickname = new Map(players.map((player) => [player.nickname, player.player_id]));
    const choicesByQuestion = new Map();
    for (const choice of choices) {
      if (!choicesByQuestion.has(choice.question_id)) choicesByQuestion.set(choice.question_id, []);
      choicesByQuestion.get(choice.question_id).push(choice);
    }
    const questionByPosition = new Map(questions.map((question) => [question.position, question]));
    const timestamp = (seconds) => new Date(`2026-11-30T10:00:${String(seconds).padStart(2, '0')}.000Z`);
    const rows = [];

    for (const nickname of COMPLETED_PLAYERS) {
      const playerId = playerByNickname.get(nickname);
      if (!playerId) throw new Error(`Demo player ${nickname} is missing; run the demo-players seeder first.`);
      for (let position = 1; position <= 5; position += 1) {
        const question = questionByPosition.get(position);
        const options = choicesByQuestion.get(question.question_id) || [];
        const correctChoice = options.find((choice) => choice.is_correct);
        const wrongChoice = options.find((choice) => !choice.is_correct);
        const isCorrect = nickname !== 'Trail Three' || position <= 3;
        const selected = isCorrect ? correctChoice : wrongChoice;
        rows.push({
          player_id: playerId,
          question_id: question.question_id,
          choice_id: selected.choice_id,
          is_correct: isCorrect,
          response_time_ms: 5000 + (position * 750),
          points_awarded: isCorrect ? 1000 : 0,
          answered_at: timestamp(10 + (rows.length % 45)),
        });
      }
    }

    const earlyPlayerId = playerByNickname.get('Early Exit');
    if (!earlyPlayerId) throw new Error('Early-exit player is missing; run the demo-players seeder first.');
    const firstQuestion = questionByPosition.get(1);
    const secondQuestion = questionByPosition.get(2);
    rows.push({
      player_id: earlyPlayerId,
      question_id: firstQuestion.question_id,
      choice_id: choicesByQuestion.get(firstQuestion.question_id).find((choice) => choice.is_correct).choice_id,
      is_correct: true,
      response_time_ms: 4200,
      points_awarded: 1000,
      answered_at: timestamp(50),
    });
    rows.push({
      player_id: earlyPlayerId,
      question_id: secondQuestion.question_id,
      choice_id: null,
      is_correct: false,
      response_time_ms: 20000,
      points_awarded: 0,
      answered_at: timestamp(59),
    });

    await queryInterface.bulkInsert('answers', rows, {});
  },

  async down(queryInterface, Sequelize) {
    const rows = await queryInterface.sequelize.query(
      `SELECT p.player_id
         FROM players p
         JOIN game_sessions s ON s.session_id = p.session_id
        WHERE s.join_code = :joinCode`,
      { type: Sequelize.QueryTypes.SELECT, replacements: { joinCode: JOIN_CODE } }
    );
    const playerIds = rows.map((row) => row.player_id);
    if (playerIds.length > 0) {
      await queryInterface.bulkDelete('answers', {
        player_id: { [Sequelize.Op.in]: playerIds },
      }, {});
    }
  },
};
