const { parseDefault } = require('../jarvis.server.importer.js');

const parserName = 'OpenKNX';
const namespace = 'openknx';

/**
 * Group OpenKNX datapoints by their top-level function and room paths.
 * @param {object} objects Instance objects indexed by ID.
 * @param {object} options Import context.
 * @returns {Promise<object[]>} Imported function and room groups.
 */
async function root(objects, options = {}) {
	const groups = new Map();

	for (const [ stateId, object ] of Object.entries(objects)) {
		if (object.type !== 'state') {
			continue;
		}

		const match = /^(openknx\.\d+)\.(.+)$/.exec(stateId);
		if (!match) {
			continue;
		}

		const path = match[2].split('.');
		if (path[0] === 'info' || path.length < 2) {
			continue;
		}

		const groupPath = path.length > 2 ? path.slice(0, 2) : path.slice(0, 1);
		const rootId = match[1] + '.' + groupPath.join('.');
		const list = groups.get(rootId) || [];
		list.push(stateId);
		groups.set(rootId, list);
	}

	const devices = [];
	for (const [ rootId, list ] of groups) {
		const groupName = rootId.slice(rootId.indexOf('.', rootId.indexOf('.') + 1) + 1)
			.split('.')
			.map(part => part.replace(/_/g, ' ').replace(/[()]/g, ''))
			.join(' / ');
		const common = objects[rootId]?.common || {};
		const device = await parseDefault({
			root: rootId,
			list,
			objects,
			'rooms': options.rooms
		}, { ...options, 'preserveStatePaths': true }, { 'name': common.name || groupName });

		devices.push({ ...device, 'sourceId': rootId });
	}

	return devices;
}

module.exports = { 'default': parserName, namespace, root };
