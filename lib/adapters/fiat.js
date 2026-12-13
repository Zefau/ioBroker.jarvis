const { parseDefault } = require('../jarvis.server.importer.js');

const parserName = 'Fiat';
const namespace = 'fiat';
const deviceObjectType = 'device';
const devicePattern = '[^.]+';

/**
 * Import a vehicle with its nested telemetry and remote-control states.
 * @param {object} deviceStructure Vehicle object tree.
 * @param {object} options Import context.
 * @returns {Promise<object>} Parsed vehicle.
 */
function parse(deviceStructure, options = {}) {
	// Keep VHR out of the import and only include direct states from the general channel.
	const list = deviceStructure.list.filter(stateId => {
		const relativePath = stateId.slice(deviceStructure.root.length + 1);
		if (relativePath === 'vhr' || relativePath.startsWith('vhr.')) {
			return false;
		}

		if (relativePath.startsWith('general.')) {
			return !relativePath.slice('general.'.length).includes('.');
		}

		return true;
	});

	return parseDefault({ ...deviceStructure, list }, { ...options, 'preserveStatePaths': true }, { 'function': 'other' });
}

/**
 * Import each vehicle once so generic discovery cannot restore excluded states.
 * @param {object} objects Adapter instance objects indexed by ID.
 * @param {object} options Import context.
 * @returns {Promise<object[]>} Parsed vehicles.
 */
async function root(objects, options = {}) {
	const rootPattern = new RegExp('^' + namespace + '\\.\\d+\\.' + devicePattern + '$');
	const roots = Object.entries(objects)
		.filter(([ id, object ]) => object.type === deviceObjectType && rootPattern.test(id))
		.map(([ id ]) => id);
	const devices = [];

	for (const rootId of roots) {
		const list = Object.entries(objects)
			.filter(([ id, object ]) => id.startsWith(rootId + '.') && object.type === 'state')
			.map(([ id ]) => id);
		const device = await parse({
			root: rootId,
			list,
			objects,
			'rooms': options.rooms
		}, options);

		devices.push({ ...device, 'sourceId': rootId });
	}

	return devices;
}

module.exports = { 'default': parserName, namespace, deviceObjectType, devicePattern, parse, root };
