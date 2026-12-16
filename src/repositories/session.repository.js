const { GameSession } = require('../models');

function findByCode(code, options = {}) {
  return GameSession.findOne({ where: { join_code: code }, ...options });
}

function create(data, options = {}) {
  return GameSession.create(data, options);
}

function update(session, changes, options = {}) {
  return session.update(changes, options);
}

module.exports = { findByCode, create, update };
