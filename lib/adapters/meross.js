const { parseDefault } = require('../jarvis.server.importer.js');

const parserName = 'Meross';
const namespace = 'meross';
const deviceObjectType = 'device';
const devicePattern = '[^.]+';

/**
 * Parse a Meross device while retaining its nested controls and sensor paths.
 * @param {object} deviceStructure Device tree and state IDs.
 * @param {object} options Importer parsing options.
 * @returns {Promise<object>} Parsed Meross device.
 */
function parse(deviceStructure, options = {}) {
	return parseDefault(deviceStructure, { ...options, 'preserveStatePaths': true });
}

module.exports = { 'default': parserName, namespace, deviceObjectType, devicePattern, parse };
