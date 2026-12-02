// Week 11 stand-in only. Week 12 replaces this with real login authentication.
const env = require('../config/env');
const userRepository = require('../repositories/user.repository');

if (env.nodeEnv === 'production') {
  throw new Error('The Week 11 X-Demo-User stand-in must be replaced before production.');
}

async function currentUser(req, res, next) {
  const schoolId = req.get('X-Demo-User');
  const user = schoolId ? await userRepository.findBySchoolId(schoolId) : null;
  req.user = user ? { user_id: user.user_id, school_id: user.school_id, role: user.role } : null;
  next();
}

module.exports = currentUser;
