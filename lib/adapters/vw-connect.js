const { parseDefault } = require('../jarvis.server.importer.js');

const parserName = 'VW Connect';
const namespace = 'vw-connect';
const deviceObjectType = 'device';
const devicePattern = '[^.]+';

/**
 * Import a vehicle with its nested status and telemetry states.
 * @param {object} deviceStructure Vehicle object tree.
 * @param {object} options Import context.
 * @returns {Promise<object>} Parsed vehicle.
 */
function parse(deviceStructure, options = {}) {
	return parseDefault(deviceStructure, { ...options, 'preserveStatePaths': true });
}

module.exports = { 'default': parserName, namespace, deviceObjectType, devicePattern, parse };
