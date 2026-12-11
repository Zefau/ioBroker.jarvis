const { parseDefault } = require('../jarvis.server.importer.js');

const parserName = 'Zigbee2MQTT';
const namespace = 'zigbee2mqtt';

const deviceObjectType = 'device';

/**
 *
 */
function parse(deviceStructure, options) {
	return parseDefault(deviceStructure, options);
}

module.exports = { 'default': parserName, namespace, deviceObjectType, parse };
