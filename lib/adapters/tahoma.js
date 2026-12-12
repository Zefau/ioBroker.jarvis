const { parseDefault } = require('../jarvis.server.importer.js');

const parserName = 'Tahoma';
const namespace = 'tahoma';

/**
 * Import Tahoma devices grouped under their devices.<label> state paths.
 * @param {object} objects Instance objects indexed by ID.
 * @param {object} options Import context.
 * @returns {Promise<object[]>} Imported Tahoma devices.
 */
async function root(objects, options = {}) {
	const groups = new Map();

	for (const [ stateId, object ] of Object.entries(objects)) {
		if (object.type !== 'state') {
			continue;
		}

		const match = /^(tahoma\.\d+\.devices\.([^.]+))\./.exec(stateId);
		if (!match) {
			continue;
		}

		const list = groups.get(match[1]) || [];
		list.push(stateId);
		groups.set(match[1], list);
	}

	const devices = [];
	for (const [ rootId, list ] of groups) {
		const common = objects[rootId]?.common || {};
		const fallbackName = rootId.slice(rootId.lastIndexOf('.') + 1).replace(/_/g, ' ');
		const device = await parseDefault({
			root: rootId,
			list,
			objects,
			'rooms': options.rooms
		}, { ...options, 'preserveStatePaths': true }, { 'name': common.name || fallbackName });

		devices.push({ ...device, 'sourceId': rootId });
	}

	return devices;
}

module.exports = { 'default': parserName, namespace, root };
