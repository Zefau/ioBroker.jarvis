const { parseDefault } = require('../jarvis.server.importer.js');

const parserName = 'mihome';
const namespace = 'mihome';

const deviceObjectType = 'channel';
const devicePattern = 'devices\\.(.*)_(.*)';

/**
 *
 */
function parse(deviceStructure, options) {
	return parseDefault(deviceStructure, options);
}

module.exports = { 'default': parserName, namespace, deviceObjectType, devicePattern, parse };
