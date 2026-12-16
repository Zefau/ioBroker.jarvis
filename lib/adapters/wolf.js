const { parseDefault } = require('../jarvis.server.importer.js');

const parserName = 'WOLF (ISM8i)';
const namespace = 'wolf';

const deviceObjectType = 'channel';
const devicePattern = '(?!(?:info|unknown)$)[^.]+';

/**
 * Resolve a localized Wolf channel name.
 * @param {string|object} name ioBroker channel name.
 * @param {string} language Preferred language.
 * @returns {string} Displayable channel name.
 */
function resolveName(name, language) {
	if (typeof name === 'string') {
		return name;
	}

	if (!name || typeof name !== 'object') {
		return '';
	}

	return name[language] || name[language.slice(0, 2)] || name.en ||
		Object.values(name).find(value => typeof value === 'string') || '';
}

/**
 * Parse one Wolf channel as a device while retaining its nested state paths.
 * @param {object} deviceStructure Channel root and its object tree.
 * @param {object} options Import context.
 * @returns {Promise<object>} Parsed Wolf channel.
 */
function parse(deviceStructure, options = {}) {
	const object = deviceStructure.objects[deviceStructure.root] || {};
	const common = object.common || {};
	const name = resolveName(common.name, options.language || 'en');

	return parseDefault(deviceStructure, { ...options, 'preserveStatePaths': true }, {
		'name': name || object._id || deviceStructure.root
	});
}

module.exports = { 'default': parserName, namespace, deviceObjectType, devicePattern, parse };
