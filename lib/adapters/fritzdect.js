const { detectFunction, detectStateElements, parseDefault } = require('../jarvis.server.importer.js');

const parserName = 'FritzDect';
const namespace = 'fritzdect';
const deviceObjectType = 'channel';
const devicePattern = 'DECT_[^.]+';

/**
 * Parse a FritzDect device or group while retaining nested state paths.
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

	return detectFunction(device, options.functionKeywords);
}

module.exports = { 'default': parserName, namespace, deviceObjectType, devicePattern, parse };
