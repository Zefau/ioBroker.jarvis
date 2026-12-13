const { parseDefault } = require('../jarvis.server.importer.js');

const parserName = 'Z-Wave JS UI';
const namespace = 'zwavews';
const devicePattern = /^zwavews\.\d+\..+$/;

/**
 * Import Z-Wave JS UI node devices and their command-class states.
 * @param {object} objects Instance objects indexed by ID.
 * @param {object} options Import context.
 * @returns {Promise<object[]>} Imported Z-Wave nodes.
 */
async function root(objects, options = {}) {
	const roots = Object.entries(objects)
		.filter(([ id, object ]) => object.type === 'device' && devicePattern.test(id))
		.map(([ id ]) => id);
	const devices = [];

	for (const rootId of roots) {
		const list = Object.entries(objects)
			.filter(([ id, object ]) => id.startsWith(rootId + '.') && object.type === 'state')
			.map(([ id ]) => id);

		if (!list.length) {
			continue;
		}

		const device = await parseDefault({
			'root': rootId,
			list,
			objects,
			'rooms': options.rooms
		}, { ...options, 'preserveStatePaths': true });

		devices.push({ ...device, 'sourceId': rootId });
	}

	return devices;
}

module.exports = { 'default': parserName, namespace, root };
