const { parseDefault } = require('../jarvis.server.importer.js');

const parserName = 'Harmony';
const namespace = 'harmony';
const deviceObjectType = 'device';
const devicePattern = '[^.]+';

/**
 * Import a Harmony hub with its activities and controlled device commands.
 * @param {object} deviceStructure Hub object tree.
 * @param {object} options Import context.
 * @returns {Promise<object>} Parsed hub.
 */
function parse(deviceStructure, options = {}) {
	return parseDefault(deviceStructure, { ...options, 'preserveStatePaths': true });
}

module.exports = { 'default': parserName, namespace, deviceObjectType, devicePattern, parse };
