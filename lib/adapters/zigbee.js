const { parseDefault } = require('../jarvis.server.importer.js');

const parserName = 'Zigbee';
const namespace = 'zigbee';

const deviceObjectType = 'device';

/**
 *
 */
function parse(deviceStructure, options) {
	return parseDefault(deviceStructure, options);
}

module.exports = { 'default': parserName, namespace, deviceObjectType, parse };
