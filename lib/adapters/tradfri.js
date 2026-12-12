const { parseDefault } = require('../jarvis.server.importer.js');

const parserName = 'Tradfri';
const namespace = 'tradfri';

/**
 * Import Tradfri accessories and groups with their matching states.
 * @param {object} objects Instance objects indexed by ID.
 * @param {object} options Import context.
 * @returns {Promise<object[]>} Imported Tradfri devices and groups.
 */
async function root(objects, options = {}) {
	const roots = Object.entries(objects)
		.filter(([, object ]) => object.type === 'device' && object.native && object.native.instanceId != null)
		.map(([ id ]) => id)
		.sort();
	const devices = [];

	for (const rootId of roots) {
		const list = Object.keys(objects).filter(id =>
			id.startsWith(rootId + '.') && objects[id].type === 'state');

		if (!list.length) {
			continue;
		}

		const common = objects[rootId].common || {};
		const name = common.name || rootId.slice(rootId.lastIndexOf('.') + 1);
		const device = await parseDefault({
			root: rootId,
			list,
			objects,
			'rooms': options.rooms
		}, { ...options, 'preserveStatePaths': true }, { name });

		devices.push({ ...device, 'sourceId': rootId });
	}

	return devices;
}

module.exports = { 'default': parserName, namespace, root };
