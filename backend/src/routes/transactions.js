const Transaction = require('../models/Transaction');
const { createCrudRouter } = require('../utils/crudRouter');

module.exports = createCrudRouter(Transaction);