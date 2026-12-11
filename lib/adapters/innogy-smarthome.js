const { parseDefault } = require('../jarvis.server.importer.js');

const parserName = 'innogy / Livisi SmartHome';
const namespace = 'innogy-smarthome'

/**
 *
 */
function parse(deviceStructure, options) {
	return parseDefault(deviceStructure, options);
}

module.exports = { 'default': parserName, namespace, parse };
