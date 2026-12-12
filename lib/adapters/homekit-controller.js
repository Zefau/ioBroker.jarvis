const { parseDefault } = require('../jarvis.server.importer.js');

const parserName = 'HomeKit Controller';
const namespace = 'homekit-controller';
const deviceObjectType = 'device';

/**
 * Import a HomeKit accessory with its service and characteristic paths.
 * @param {object} deviceStructure Accessory object tree.
 * @param {object} options Import context.
 * @returns {Promise<object>} Parsed accessory.
 */
function parse(deviceStructure, options = {}) {
	return parseDefault(deviceStructure, { ...options, 'preserveStatePaths': true });
}

module.exports = { 'default': parserName, namespace, deviceObjectType, parse };
