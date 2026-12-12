const { parseDefault } = require('../jarvis.server.importer.js');

const parserName = 'EnOcean';
const namespace = 'enocean';
const deviceObjectType = 'device';
const devicePattern = '[^.]+';

/**
 * Import an EnOcean device or gateway using its state metadata.
 * @param {object} deviceStructure Device object tree.
 * @param {object} options Import context.
 * @returns {Promise<object>} Parsed device.
 */
function parse(deviceStructure, options = {}) {
	return parseDefault(deviceStructure, { ...options, 'preserveStatePaths': true });
}

module.exports = { 'default': parserName, namespace, deviceObjectType, devicePattern, parse };
