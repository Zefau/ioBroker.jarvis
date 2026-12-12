const { parseDefault } = require('../jarvis.server.importer.js');

const parserName = 'Alexa 2';
const namespace = 'alexa2';

/**
 * Import Echo devices and Smart Home channels once per root, including nested states.
 * @param {object} objects Instance objects indexed by ID.
 * @param {object} options Import context.
 * @returns {Promise<object[]>} Parsed Alexa devices.
 */
async function root(objects, options = {}) {
	const entries = Object.entries(objects);
	const roots = new Set();
	const devices = [];

	for (const [ id, object ] of entries) {
		const echo = /^alexa2\.\d+\.Echo-Devices\.[^.]+(?:\.|$)/.exec(id);
		const smartHome = /^alexa2\.\d+\.Smart-Home-Devices\.[^.]+$/.exec(id);

		if (echo && object.type === 'device') {
			roots.add(echo[0].replace(/\.$/, ''));
		}

		if (smartHome && object.type === 'channel') {
			roots.add(id);
		}
	}

	for (const sourceId of roots) {
		const subtree = entries.filter(([ id ]) => id === sourceId || id.startsWith(sourceId + '.'));
		const list = subtree.filter(([, child ]) => child.type === 'state').map(([ id ]) => id);

		if (!list.length) {
			continue;
		}

		const device = await parseDefault({
			'root': sourceId,
			list,
			'objects': Object.fromEntries(subtree),
			'rooms': options.rooms
		}, { ...options, 'preserveStatePaths': true }, objects[sourceId] ? {} : { 'name': sourceId });
		devices.push({ ...device, sourceId });
	}

	return devices;
}

module.exports = { 'default': parserName, namespace, root };
