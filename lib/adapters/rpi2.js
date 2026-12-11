const { v5: uuid } = require('uuid');
const { getRoom } = require('../jarvis.server.importer.js');

const parserName = 'rpi2';
const namespace = 'rpi2';

const deviceObjectType = 'state';

/**
 *
 *
 */
function root(objects, options) {
	return new Promise(resolve => {
		const stateList = Object.values(objects).map(state => state.id);
		
		const devices = {};
		const instances = [ ...new Set(stateList.map(stateId => stateId.match(/^rpi2\.(\d+)\.cpu\.load1$/)).filter(Boolean).map(match => Number(match[1]))) ];
			
		instances.forEach(instance => {
			// device
			devices[namespace + '.' + instance] = devices[namespace + '.' + instance] || {
				'id': (namespace + '.' + instance).toLowerCase().replace(/ /g, '') + '_' + uuid(namespace + '.' + instance, '4eaf6392-6a70-4802-b343-5ff1a1673f39').substr(0, 5),
				'sourceId': namespace + '.' + instance,
				'name': namespace + '.' + instance,
				'function': 'server',
				'room': getRoom(namespace + '.' + instance, options.rooms),
				'states': {}
			}
			
			// add states
			stateList.forEach(state => {
				if (!state.startsWith(namespace + '.' + instance + '.')) {
					return;
				}

				const stateKey = state.replace(namespace + '.' + instance + '.', '').replace(/\./g, '-');
				devices[namespace + '.' + instance].states[stateKey] = {
					"state": state
				}
			});
		});
		
		resolve(Object.values(devices));
	});
}

module.exports = { 'default': parserName, namespace, deviceObjectType, root };
