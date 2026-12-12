const { parseDefault } = require('../jarvis.server.importer.js');

const parserName = 'Chromecast';
const namespace = 'chromecast';
const deviceObjectType = 'device';
const devicePattern = '[^.]+';

/**
 * Import a Chromecast device with its player and playlist states.
 * @param {object} deviceStructure Chromecast object tree.
 * @param {object} options Import context.
 * @returns {Promise<object>} Parsed device.
 */
function parse(deviceStructure, options = {}) {
	return parseDefault(deviceStructure, { ...options, 'preserveStatePaths': true });
}

module.exports = { 'default': parserName, namespace, deviceObjectType, devicePattern, parse };
