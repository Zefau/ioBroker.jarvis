const { parseDefault } = require('../jarvis.server.importer.js');

const parserName = 'Sonos';
const namespace = 'sonos';
const deviceObjectType = 'channel';
const devicePattern = 'root\\.[^.]+';

/**
 * Import an individual Sonos player rather than the shared root device.
 * @param {object} deviceStructure Player object tree.
 * @param {object} options Import context.
 * @returns {Promise<object>} Parsed player.
 */
function parse(deviceStructure, options = {}) {
	return parseDefault(deviceStructure, { ...options, 'preserveStatePaths': true });
}

module.exports = { 'default': parserName, namespace, deviceObjectType, devicePattern, parse };
