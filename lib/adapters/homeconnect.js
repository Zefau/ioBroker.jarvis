const { parseDefault } = require('../jarvis.server.importer.js');

const parserName = 'Home Connect';
const namespace = 'homeconnect';
const deviceObjectType = 'device';
const devicePattern = '[^.]+';

/**
 * Import a Home Connect appliance with all nested program and control states.
 * @param {object} deviceStructure Appliance object tree.
 * @param {object} options Import context.
 * @returns {Promise<object>} Parsed appliance.
 */
function parse(deviceStructure, options = {}) {
	return parseDefault(deviceStructure, { ...options, 'preserveStatePaths': true });
}

module.exports = { 'default': parserName, namespace, deviceObjectType, devicePattern, parse };
