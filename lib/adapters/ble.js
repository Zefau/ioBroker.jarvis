const { parseDefault } = require('../jarvis.server.importer.js');

const parserName = 'Bluetooth (ble)';
const namespace = 'ble'

/**
 *
 */
function parse(deviceStructure, options) {
	return parseDefault(deviceStructure, options);
}

module.exports = { 'default': parserName, namespace, parse };
