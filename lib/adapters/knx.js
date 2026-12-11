const { v5: uuid } = require('uuid');
const { detectFunction, detectStateElements, getRoom } = require('../jarvis.server.importer.js');

const parserName = 'knx';
const namespace = 'knx'
const deviceObjectType = 'state'

/**
 *
 * @see https://github.com/Zefau/ioBroker.jarvis/issues/231
 */
function root(objects, options) {
	return new Promise(resolve => {
		const devices = [];
		
		for (const objectId in objects) {
			const obj = objects[objectId];
			
			if (objectId.indexOf('.info.connection') > -1) {
				continue;
			}
			
			const name = objectId.replace('knx.', '').substr(2).replace(/\./g, ' - ').replace(/_/g, ' ');
			let device = {
				'id': (obj.common && obj.common.name || name).toLowerCase().replace(/ /g, '') + '_' + uuid(objectId, '4eaf6392-6a70-4802-b343-5ff1a1673f39').substr(0, 5),
				'sourceId': objectId,
				name,
				'function': 'other',
				'room': getRoom(objectId, options.rooms),
				'states': {
					[obj.native.address]: detectStateElements(objectId, { 'objects': objects })
				}
			}
			
			device = detectFunction(device, options.functionKeywords);
			devices.push(device);
		}
		
		resolve(devices);
	});
}

module.exports = { 'default': parserName, namespace, deviceObjectType, root };
