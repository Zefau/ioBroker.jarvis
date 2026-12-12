const { parseDefault } = require('../jarvis.server.importer.js');

const parserName = 'Smartgarden';
const namespace = 'smartgarden';
const deviceObjectType = 'device';
const devicePattern = 'LOCATION_[^.]+\\.DEVICE_[^.]+';

/**
 * Import a garden device using its common service name when available.
 * @param {object} deviceStructure Device and service object tree.
 * @param {object} options Import context.
 * @returns {Promise<object>} Parsed garden device.
 */
function parse(deviceStructure, options = {}) {
	const nameId = deviceStructure.list.find(stateId =>
		/^SERVICE_COMMON_[^.]+\.name_value$/.test(stateId.slice(deviceStructure.root.length + 1)));
	const name = nameId && deviceStructure.states?.[nameId]?.val;
	const device = { 'function': 'other' };

	if (typeof name === 'string' && name.trim()) {
		device.name = name;
	}

	return parseDefault(deviceStructure, { ...options, 'preserveStatePaths': true }, device);
}

module.exports = { 'default': parserName, namespace, deviceObjectType, devicePattern, parse };
