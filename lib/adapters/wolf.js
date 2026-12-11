const { validateStates, parseDefault } = require('../jarvis.server.importer.js');
const _rfdc = require('rfdc/default');

const parserName = 'WOLF (ISM8i)';
const namespace = 'wolf';

const deviceObjectType = 'channel';

/**
 *
 *
 */
function parse(deviceStructure, options) {
	return parseDefault(deviceStructure, options);
}

module.exports = { 'default': parserName, namespace, deviceObjectType, parse };
