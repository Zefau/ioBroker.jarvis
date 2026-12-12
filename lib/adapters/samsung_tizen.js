const { parseDefault } = require('../jarvis.server.importer.js');

const parserName = 'Samsung Tizen';
const namespace = 'samsung_tizen';

/**
 * Import the instance's television controls without authentication configuration.
 * @param {object} objects Instance objects indexed by ID.
 * @param {object} options Import context.
 * @returns {Promise<object[]>} Parsed television, or an empty array if no controls exist.
 */
async function root(objects, options = {}) {
	const list = Object.entries(objects).filter(([ id, object ]) =>
		object.type === 'state' && /^samsung_tizen\.\d+\./.test(id) && !/^samsung_tizen\.\d+\.config(?:\.|$)/.test(id))
		.map(([ id ]) => id);

	if (!list.length) {
		return [];
	}

	const sourceId = list[0].split('.').slice(0, 2).join('.');
	const device = await parseDefault({
		'root': sourceId,
		list,
		objects,
		'rooms': options.rooms
	}, { ...options, 'preserveStatePaths': true }, { 'name': sourceId });

	return [ { ...device, sourceId } ];
}

module.exports = { 'default': parserName, namespace, root };
