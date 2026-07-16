const Notification = require('../models/Notification');
const { createCrudRouter } = require('../utils/crudRouter');

module.exports = createCrudRouter(Notification);