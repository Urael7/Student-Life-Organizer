const Exam = require('../models/Exam');
const { createCrudRouter } = require('../utils/crudRouter');

module.exports = createCrudRouter(Exam);