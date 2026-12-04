const { app, request, bearer, DEMO_PASSWORD } = require('../setup/helpers');
const { sequelize } = require('../../src/models');

const HOST = '2099-0001';
const PLAYER_ONE = '2099-0002';
const PLAYER_TWO = '2099-0003';

afterAll(() => sequelize.close());

test('GET /game-info describes QuizClimb', async () => {
  const res = await request(app).get('/api/v1/game-info');
  expect(res.status).toBe(200);
  expect(res.body.slug).toBe('quiz-climb');
});

test('login uses the same response for a wrong password and an unknown school ID', async () => {
  const wrong = await request(app).post('/api/v1/auth/login').send({ school_id: HOST, password: 'wrong' });
  const missing = await request(app).post('/api/v1/auth/login').send({ school_id: '2099-9999', password: 'wrong' });
  expect(wrong.status).toBe(401);
  expect(missing.status).toBe(401);
  expect(wrong.body.error.code).toBe('INVALID_CREDENTIALS');
  expect(missing.body.error.code).toBe('INVALID_CREDENTIALS');
});

test('GET /auth/me returns the account for a valid token', async () => {
  const token = await bearer(HOST);
  const res = await request(app).get('/api/v1/auth/me').set('Authorization', token);
  expect(res.status).toBe(200);
  expect(res.body.user.school_id).toBe(HOST);
  expect(res.body.user).not.toHaveProperty('password_hash');
});

test('GET /question-sets allows a host and refuses a player', async () => {
  const hostToken = await bearer(HOST);
  const playerToken = await bearer(PLAYER_ONE);
  expect((await request(app).get('/api/v1/question-sets').set('Authorization', hostToken)).status).toBe(200);
  const denied = await request(app).get('/api/v1/question-sets').set('Authorization', playerToken);
  expect(denied.status).toBe(403);
  expect(denied.body.error.code).toBe('FORBIDDEN');
});

test('a host can create and remove an unused question set', async () => {
  const token = await bearer(HOST);
  const created = await request(app).post('/api/v1/question-sets')
    .set('Authorization', token)
    .send({ title: `Test set ${Date.now()}`, description: 'Created by the API integration test.' });
  expect(created.status).toBe(201);
  expect(created.body.question_set_id).toBeGreaterThan(0);
  const removed = await request(app).delete(`/api/v1/question-sets/${created.body.question_set_id}`).set('Authorization', token);
  expect(removed.status).toBe(204);
});

test('registration creates a PLAYER and does not return the stored password hash', async () => {
  const suffix = `${Date.now()}`.slice(-8);
  const res = await request(app).post('/api/v1/auth/register').send({
    school_id: `2099-${suffix}`,
    full_name: 'API Test Player',
    email: `api-test-${Date.now()}@quizclimb.test`,
    password: 'QuizTest2026!',
    role: 'ADMIN',
  });
  expect(res.status).toBe(201);
  expect(res.body.user.role).toBe('PLAYER');
  expect(res.body.user).not.toHaveProperty('password_hash');
});

test('weak registration passwords are rejected with a validation error', async () => {
  const res = await request(app).post('/api/v1/auth/register').send({
    school_id: `2099-${`${Date.now()}`.slice(-8)}`,
    full_name: 'Weak Password Test',
    email: `weak-${Date.now()}@quizclimb.test`,
    password: 'onlyletters',
  });
  expect(res.status).toBe(400);
  expect(res.body.error.code).toBe('VALIDATION_FAILED');
});

test('a host can start a game, players can join, and the current question can be answered', async () => {
  const hostToken = await bearer(HOST);
  const playerOneToken = await bearer(PLAYER_ONE);
  const playerTwoToken = await bearer(PLAYER_TWO);
  const sets = await request(app).get('/api/v1/question-sets').set('Authorization', hostToken);
  const demoSet = sets.body.find((set) => set.title === 'QuizClimb Demo: Starter Questions');
  expect(demoSet).toBeDefined();

  const created = await request(app).post('/api/v1/sessions').set('Authorization', hostToken)
    .send({ question_set_id: demoSet.question_set_id });
  expect(created.status).toBe(201);
  const code = created.body.code;

  const firstSeat = await request(app).post(`/api/v1/sessions/${code}/players`)
    .set('Authorization', playerOneToken).send({ nickname: `Run${Date.now()}`.slice(-8) });
  expect(firstSeat.status).toBe(201);
  const secondSeat = await request(app).post(`/api/v1/sessions/${code}/players`)
    .set('Authorization', playerTwoToken).send({ nickname: `Alt${Date.now()}`.slice(-8) });
  expect(secondSeat.status).toBe(201);

  const started = await request(app).patch(`/api/v1/sessions/${code}`).set('Authorization', hostToken).send({ status: 'RUNNING' });
  expect(started.status).toBe(200);
  const question = await request(app).get(`/api/v1/sessions/${code}/question`);
  expect(question.status).toBe(200);
  expect(question.body.choices[0]).not.toHaveProperty('is_correct');

  const answer = await request(app).post(`/api/v1/sessions/${code}/answers`).set('Authorization', playerOneToken).send({
    question_id: question.body.question_id,
    choice_id: question.body.choices[0].choice_id,
  });
  expect(answer.status).toBe(201);
  expect(answer.body).toHaveProperty('points_awarded');

  const duplicate = await request(app).post(`/api/v1/sessions/${code}/answers`).set('Authorization', playerOneToken).send({
    question_id: question.body.question_id,
    choice_id: question.body.choices[0].choice_id,
  });
  expect(duplicate.status).toBe(409);
  const leaderboard = await request(app).get(`/api/v1/sessions/${code}/leaderboard`);
  expect(leaderboard.status).toBe(200);
  expect(leaderboard.body).toHaveLength(2);

  const closed = await request(app).patch(`/api/v1/sessions/${code}`).set('Authorization', hostToken).send({ status: 'CLOSED' });
  expect(closed.status).toBe(200);
});

test('an invalid results timestamp returns a client error', async () => {
  const res = await request(app).get('/api/v1/results?since=not-a-date').set('X-Hub-Key', process.env.HUB_API_KEY);
  expect(res.status).toBe(400);
  expect(res.body.error.code).toBe('INVALID_SINCE');
});
