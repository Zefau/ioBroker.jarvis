const { detectFunction, detectStateElements, parseDefault } = require('../jarvis.server.importer.js');

const parserName = 'Govee Smart';
const namespace = 'govee-smart';
const deviceObjectType = 'device';

/**
 * Parse a Govee Smart device and retain nested state paths as unique keys.
 * @param {object} deviceStructure Device tree and state IDs.
 * @param {object} options Importer parsing options.
 * @returns {Promise<object>} Parsed device.
 */
async function parse(deviceStructure, options = {}) {
	const device = await parseDefault(deviceStructure, options);
	device.states = Object.fromEntries(deviceStructure.list.map(stateId => [
		stateId.slice(deviceStructure.root.length + 1).replace(/\./g, '-'),
		detectStateElements(stateId, deviceStructure)
	]));

	if (device.function === 'group') {
		device.function = 'other';
	}

	return detectFunction(device, options.functionKeywords);
}

module.exports = { 'default': parserName, namespace, deviceObjectType, parse };
