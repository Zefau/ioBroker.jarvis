const { parseDefault } = require('../jarvis.server.importer.js');

const parserName = 'Dreame';
const namespace = 'dreame';
const deviceObjectType = 'device';
const devicePattern = '[^.]+';

/**
 * Import a Dreame vacuum or mower with its nested status and remote controls.
 * @param {object} deviceStructure Device object tree.
 * @param {object} options Import context.
 * @returns {Promise<object>} Parsed device.
 */
function parse(deviceStructure, options = {}) {
	const list = deviceStructure.list.filter(stateId => {
		const relativePath = stateId.slice(deviceStructure.root.length + 1);
		const isMapPath = relativePath === 'map' || relativePath.startsWith('map.');
		const isNumberedStatusPath = /^status\.\d+-(?:\d+|undefined)(?:\.|$)/.test(relativePath);
		const isGeneralPath = relativePath === 'general' || relativePath.startsWith('general.');
		const isDisplayNamePath = relativePath === 'general.deviceInfo.displayName';

		return !isMapPath && !isNumberedStatusPath && (!isGeneralPath || isDisplayNamePath);
	});

	return parseDefault({ ...deviceStructure, list }, { ...options, 'preserveStatePaths': true });
}

/**
 * Import each Dreame device once so generic discovery cannot restore map states.
 * @param {object} objects Adapter instance objects indexed by ID.
 * @param {object} options Import context.
 * @returns {Promise<object[]>} Parsed devices.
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
