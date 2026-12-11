const { parseDefault } = require('../jarvis.server.importer.js');

const parserName = 'Lifx';
const namespace = 'lifx';

const deviceObjectType = 'channel';

/**
 *
 */
function parse(deviceStructure, options) {
	return parseDefault(deviceStructure, options);
}

module.exports = { 'default': parserName, namespace, deviceObjectType, parse };
