const userRepository = require('../repositories/user.repository');
const { conflict, notFound } = require('../errors/app-error');

async function list() {
  return userRepository.findAll();
}

async function changeRole(id, role, actingUser) {
  if (Number(id) === Number(actingUser.user_id)) {
    throw conflict('CANNOT_CHANGE_OWN_ROLE', 'An admin cannot change their own role.');
  }
  const user = await userRepository.findById(id);
  if (!user) throw notFound('USER_NOT_FOUND', `User ${id} was not found.`);
  return userRepository.update(user, { role });
}

module.exports = { list, changeRole };
