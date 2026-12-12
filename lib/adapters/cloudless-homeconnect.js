const { parseDefault } = require('../jarvis.server.importer.js');

const parserName = 'Cloudless Home Connect';
const namespace = 'cloudless-homeconnect';
const deviceObjectType = 'device';
const devicePattern = '[^.]+';

/**
 * Import a local Home Connect appliance without collapsing nested state names.
 * @param {object} deviceStructure Appliance object tree.
 * @param {object} options Import context.
 * @returns {Promise<object>} Parsed appliance.
 */
function parse(deviceStructure, options = {}) {
	return parseDefault(deviceStructure, { ...options, 'preserveStatePaths': true });
}

module.exports = { 'default': parserName, namespace, deviceObjectType, devicePattern, parse };
