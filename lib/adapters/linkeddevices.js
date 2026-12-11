const { parseDefault } = require('../jarvis.server.importer.js');

const parserName = 'Linked Devices';
const namespace = 'linkeddevices';

/**
 *
 */
function parse(deviceStructure, options) {
	return parseDefault(deviceStructure, options);
}

module.exports = { 'default': parserName, namespace, parse };
