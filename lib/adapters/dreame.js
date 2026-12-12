const { parseDefault } = require('../jarvis.server.importer.js');

const parserName = 'Dreame';
const namespace = 'dreame';
const deviceObjectType = 'device';
const devicePattern = '[^.]+';

/**
 * Import a Dreame vacuum or mower with its nested status and remote controls.
 * @param {object} deviceStructure Device object tree.
 * @param {object} options Import context.
 * @returns {Promise<object>} Parsed device.
 */
function parse(deviceStructure, options = {}) {
	return parseDefault(deviceStructure, { ...options, 'preserveStatePaths': true });
}

module.exports = { 'default': parserName, namespace, deviceObjectType, devicePattern, parse };
