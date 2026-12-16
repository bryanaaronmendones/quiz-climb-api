const { app, request, bearer } = require('../setup/helpers');
const { sequelize } = require('../../src/models');
const fs = require('fs');
const path = require('path');

const HOST = '2099-0001';
const PLAYER = '2099-0002';

afterAll(() => sequelize.close());
const uploadedFiles = [];
afterAll(async () => {
  await Promise.all(uploadedFiles.map((file) => fs.promises.unlink(file).catch(() => {})));
});

async function createSet(token, title = `Question bank ${Date.now()}`) {
  const response = await request(app).post('/api/v1/question-sets')
    .set('Authorization', token)
    .send({ title });
  expect(response.status).toBe(201);
  return response.body;
}

const questionBody = {
  prompt: 'Which planet is our home?',
  time_limit_seconds: 25,
  choices: [
    { choice_text: 'Earth', is_correct: true },
    { choice_text: 'Mars', is_correct: false },
  ],
};

test('question set listing is searchable, sorted, paginated, and enveloped', async () => {
  const token = await bearer(HOST);
  const response = await request(app).get('/api/v1/question-sets?search=Starter&sort=title&page=1&limit=1')
    .set('Authorization', token);
  expect(response.status).toBe(200);
  expect(response.body.meta).toMatchObject({ page: 1, limit: 1 });
  expect(response.body.data[0].title).toBe('QuizClimb Demo: Starter Questions');
});

test('a host can create and manage questions with server-assigned positions', async () => {
  const token = await bearer(HOST);
  const set = await createSet(token);
  const created = await request(app).post(`/api/v1/question-sets/${set.question_set_id}/questions`)
    .set('Authorization', token).send(questionBody);
  expect(created.status).toBe(201);
  expect(created.body.position).toBe(1);
  expect(created.body.choices).toHaveLength(2);
  expect(created.body.choices.filter((choice) => choice.is_correct)).toHaveLength(1);

  const included = await request(app).get(`/api/v1/question-sets/${set.question_set_id}?include=questions`)
    .set('Authorization', token);
  expect(included.status).toBe(200);
  expect(included.body.questions[0].prompt).toBe(questionBody.prompt);

  const updated = await request(app).patch(`/api/v1/question-sets/${set.question_set_id}/questions/${created.body.question_id}`)
    .set('Authorization', token).send({ prompt: 'Updated prompt' });
  expect(updated.status).toBe(200);
  expect(updated.body.prompt).toBe('Updated prompt');

  const invalid = await request(app).post(`/api/v1/question-sets/${set.question_set_id}/questions`)
    .set('Authorization', token).send({
      ...questionBody,
      choices: [
        { choice_text: 'A', is_correct: true },
        { choice_text: 'B', is_correct: true },
      ],
    });
  expect(invalid.status).toBe(400);
  expect(invalid.body.error.code).toBe('VALIDATION_FAILED');

  const denied = await request(app).post(`/api/v1/question-sets/${set.question_set_id}/questions`)
    .set('Authorization', await bearer(PLAYER)).send(questionBody);
  expect(denied.status).toBe(403);
});

test('a question set freezes after a game is created', async () => {
  const token = await bearer(HOST);
  const set = await createSet(token, `Frozen bank ${Date.now()}`);
  const question = await request(app).post(`/api/v1/question-sets/${set.question_set_id}/questions`)
    .set('Authorization', token).send(questionBody);
  expect(question.status).toBe(201);

  const session = await request(app).post('/api/v1/sessions').set('Authorization', token)
    .send({ question_set_id: set.question_set_id });
  expect(session.status).toBe(201);

  const change = await request(app).patch(`/api/v1/question-sets/${set.question_set_id}/questions/${question.body.question_id}`)
    .set('Authorization', token).send({ prompt: 'This edit must be rejected' });
  expect(change.status).toBe(409);
  expect(change.body.error.code).toBe('QUESTION_SET_FROZEN');
});

test('cover uploads accept PNG/JPEG up to 1 MB, reject other types, and serve the saved image', async () => {
  const token = await bearer(HOST);
  const set = await createSet(token, `Cover bank ${Date.now()}`);
  const accepted = await request(app).put(`/api/v1/question-sets/${set.question_set_id}/cover`)
    .set('Authorization', token)
    .attach('cover', Buffer.from('test png bytes'), { filename: 'cover.png', contentType: 'image/png' });
  expect(accepted.status).toBe(200);
  expect(accepted.body.cover_url).toMatch(/^\/uploads\/covers\/set-\d+-[\w-]+\.png$/);
  const uploadedPath = path.join(__dirname, '..', '..', 'uploads', 'covers', path.basename(accepted.body.cover_url));
  uploadedFiles.push(uploadedPath);
  expect((await request(app).get(accepted.body.cover_url)).status).toBe(200);

  const wrongType = await request(app).put(`/api/v1/question-sets/${set.question_set_id}/cover`)
    .set('Authorization', token)
    .attach('cover', Buffer.from('plain text'), { filename: 'note.txt', contentType: 'text/plain' });
  expect(wrongType.status).toBe(400);
  expect(wrongType.body.error.code).toBe('INVALID_FILE_TYPE');

  const tooLarge = await request(app).put(`/api/v1/question-sets/${set.question_set_id}/cover`)
    .set('Authorization', token)
    .attach('cover', Buffer.alloc(1024 * 1024 + 1), { filename: 'large.jpg', contentType: 'image/jpeg' });
  expect(tooLarge.status).toBe(413);
});
