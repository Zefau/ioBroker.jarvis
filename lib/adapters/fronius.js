const { parseDefault } = require('../jarvis.server.importer.js');

const parserName = 'Fronius';
const namespace = 'fronius';
const channelPattern = /^fronius\.\d+\.(?:inverter|meter|storage|sensorcard)\..+$/;
const syntheticRoots = {
	'ohmpilot': 'Fronius Ohmpilot',
	'string': 'Fronius String'
};

/**
 * Import Fronius inverter, meter, storage, sensor and site data.
 * @param {object} objects Instance objects indexed by ID.
 * @param {object} options Import context.
 * @returns {Promise<object[]>} Imported Fronius devices.
 */
async function root(objects, options = {}) {
	const instanceMatch = Object.keys(objects).map(id => /^fronius\.\d+\./.exec(id)).find(Boolean);
	if (!instanceMatch) {
		return [];
	}

	const instanceRoot = instanceMatch[0].slice(0, -1);
	const channels = Object.entries(objects)
		.filter(([ id, object ]) => object.type === 'channel' && channelPattern.test(id))
		.map(([ id ]) => id);
	const roots = channels.filter(rootId =>
		!channels.some(parentId => parentId !== rootId && rootId.startsWith(parentId + '.')));
	const siteRoot = instanceRoot + '.site';
	if (objects[siteRoot]?.type === 'channel') {
		roots.push(siteRoot);
	}

	for (const [ suffix ] of Object.entries(syntheticRoots)) {
		const rootId = instanceRoot + '.' + suffix;
		if (!roots.some(existing => rootId.startsWith(existing + '.'))) {
			roots.push(rootId);
		}
	}

	const devices = [];
	for (const rootId of [ ...new Set(roots) ].sort()) {
		const list = Object.keys(objects).filter(id =>
			id.startsWith(rootId + '.') && objects[id].type === 'state');

		if (!list.length) {
			continue;
		}

		const common = objects[rootId]?.common || {};
		const category = rootId.slice(instanceRoot.length + 1).split('.')[0];
		const name = common.name || syntheticRoots[category] || rootId.slice(rootId.lastIndexOf('.') + 1);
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
