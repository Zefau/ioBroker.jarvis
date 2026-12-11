const { parse } = require('./mqtt.js');

const parserName = 'Sonoff';
const namespace = 'sonoff';

const deviceObjectType = 'channel';
const devicePattern = '((?!info).)*';

module.exports = { 'default': parserName, parse, namespace, deviceObjectType, devicePattern };
