const { parseDefault } = require('../jarvis.server.importer.js');

const parserName = 'Deconz';
const namespace = 'deconz';

const deviceObjectType = 'device';
const devicePattern = '(((Lights|Groups|Sensors)+\\.\\d*)|((lights|groups|sensors)+\\.\\w*\\d*))';

/**
 *
 */
function parse(deviceStructure, options) {
	return parseDefault(deviceStructure, options);
}

module.exports = { 'default': parserName, namespace, deviceObjectType, devicePattern, parse };
