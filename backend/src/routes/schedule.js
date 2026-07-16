const Schedule = require('../models/Schedule');
const { createCrudRouter } = require('../utils/crudRouter');

module.exports = createCrudRouter(Schedule);