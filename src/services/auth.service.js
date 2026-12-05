const userRepository = require('../repositories/user.repository');
const password = require('../security/password');
const token = require('../security/token');
const { unauthorized } = require('../errors/app-error');

async function register(data) {
  const passwordHash = await password.hash(data.password);
  const user = await userRepository.create({
    school_id: data.school_id,
    full_name: data.full_name,
    email: data.email,
    password_hash: passwordHash,
    role: 'PLAYER',
  });
  return user;
}

async function login(schoolId, plainPassword) {
  const user = await userRepository.findForLogin(schoolId);
  const valid = await password.matches(plainPassword, user && user.password_hash);
  if (!valid) {
    throw unauthorized('School ID or password is incorrect.', 'INVALID_CREDENTIALS');
  }
  return { token: token.issue(user), user };
}

module.exports = { register, login };
