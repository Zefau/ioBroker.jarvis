const { parseDefault } = require('../jarvis.server.importer.js');

const parserName = 'Yeelight 2';
const namespace = 'yeelight-2';

const deviceObjectType = 'device';

/**
 *
 */
function parse(deviceStructure, options) {
	return parseDefault(deviceStructure, options);
}

module.exports = { 'default': parserName, namespace, deviceObjectType, parse };
