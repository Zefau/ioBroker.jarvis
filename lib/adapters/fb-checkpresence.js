const { parseDefault } = require('../jarvis.server.importer.js');

const parserName = 'fb-checkpresence';
const namespace = 'fb-checkpresence';

/**
 * Import each FRITZ!Box device and its state tree.
 * @param {object} objects Instance objects indexed by ID.
 * @param {object} options Import context.
 * @returns {Promise<object[]>} Imported devices.
 */
async function root(objects, options = {}) {
	const roots = Object.keys(objects).filter(id =>
		(objects[id].type === 'device' && /^fb-checkpresence\.\d+\.fb-devices\.[^.]+$/.test(id)) ||
		(objects[id].type === 'folder' && /^fb-checkpresence\.\d+\.familyMembers\.[^.]+$/.test(id)));
	const devices = [];

	for (const rootId of roots) {
		const list = Object.keys(objects).filter(id =>
			id.startsWith(rootId + '.') && objects[id].type === 'state');

		if (!list.length) {
			continue;
		}

		const nameId = rootId + '.devicename';
		const state = list.includes(nameId) && typeof options.getState === 'function'
			? await options.getState(nameId)
			: null;
		const common = objects[rootId].common || {};
		const stateName = state && state.val;
		const name = typeof stateName === 'string' && stateName.trim()
			? stateName
			: objects[rootId].type === 'folder'
				? common.name || common.desc || rootId
				: common.desc || common.name || rootId;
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
