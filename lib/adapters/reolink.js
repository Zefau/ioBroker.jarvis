const { parseDefault } = require('../jarvis.server.importer.js');

const parserName = 'Reolink';
const namespace = 'reolink';

/**
 * Import an instance's camera or recorder with its sensor and control channels.
 * @param {object} objects Instance objects indexed by ID.
 * @param {object} options Import context.
 * @returns {Promise<object[]>} Parsed camera or recorder, or an empty array if no states exist.
 */
async function root(objects, options = {}) {
	const list = Object.entries(objects).filter(([ id, object ]) =>
		object.type === 'state' && /^reolink\.\d+\./.test(id)).map(([ id ]) => id);

	if (!list.length) {
		return [];
	}

	const sourceId = list[0].split('.').slice(0, 2).join('.');
	const nameId = sourceId + '.device.name';
	const state = list.includes(nameId) && typeof options.getState === 'function' ? await options.getState(nameId) : null;
	const name = typeof state?.val === 'string' && state.val.trim() ? state.val : sourceId;
	const device = await parseDefault({
		'root': sourceId,
		list,
		objects,
		'rooms': options.rooms
	}, { ...options, 'preserveStatePaths': true }, { name });

	return [ { ...device, sourceId } ];
}

module.exports = { 'default': parserName, namespace, root };
