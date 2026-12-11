const { parseDefault } = require('../jarvis.server.importer.js');

const parserName = 'Wifilight';
const namespace = 'wifilight';

const deviceObjectType = 'device';

/**
 *
 */
function parse(deviceStructure, options) {
	return parseDefault(deviceStructure, options);
}

module.exports = { 'default': parserName, namespace, deviceObjectType, parse };
