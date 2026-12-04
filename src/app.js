// Builds the Express app. Does NOT start listening - server.js does that.
const express = require('express');
const morgan = require('morgan');
const env = require('./config/env');
const routes = require('./routes');
const notFound = require('./middlewares/not-found');
const errorHandler = require('./middlewares/error-handler');
const cors = require('./middlewares/cors');

const app = express();

// Log request metadata only. Request bodies and headers are never logged.
if (env.nodeEnv !== 'test') app.use(morgan('dev'));
app.use(cors(env.corsOrigins));
app.use(express.json());

// Hub Contract: every endpoint lives under /api/v1
app.use('/api/v1', routes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
