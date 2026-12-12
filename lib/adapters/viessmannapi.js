const { parseDefault } = require('../jarvis.server.importer.js');

const parserName = 'Viessmann';
const namespace = 'viessmannapi';
const deviceObjectType = 'device';
const devicePattern = '[^.]+';

/**
 * Parse one Viessmann installation and retain nested equipment state paths.
 * @param {object} deviceStructure Installation tree and state IDs.
 * @param {object} options Importer parsing options.
 * @returns {Promise<object>} Parsed Viessmann installation.
 */
function parse(deviceStructure, options = {}) {
	return parseDefault(deviceStructure, { ...options, 'preserveStatePaths': true });
}

module.exports = { 'default': parserName, namespace, deviceObjectType, devicePattern, parse };
