const { parseDefault } = require('../jarvis.server.importer.js');

const parserName = 'Fiat';
const namespace = 'fiat';
const deviceObjectType = 'device';
const devicePattern = '[^.]+';

/**
 * Import a vehicle with its nested telemetry and remote-control states.
 * @param {object} deviceStructure Vehicle object tree.
 * @param {object} options Import context.
 * @returns {Promise<object>} Parsed vehicle.
 */
function parse(deviceStructure, options = {}) {
	return parseDefault(deviceStructure, { ...options, 'preserveStatePaths': true }, { 'function': 'other' });
}

module.exports = { 'default': parserName, namespace, deviceObjectType, devicePattern, parse };
