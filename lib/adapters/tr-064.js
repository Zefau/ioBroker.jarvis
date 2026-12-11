const { v5: uuid } = require('uuid');
const _rfdc = require('rfdc/default');

const { validateStates, getRoom } = require('../jarvis.server.importer.js');

const parserName = 'tr-064';
const namespace = 'tr-064';
const deviceObjectType = 'state';
const UUID_NAMESPACE = '4eaf6392-6a70-4802-b343-5ff1a1673f39';

/*
 * State Mapping
 */
const STATE_MAPPING = {
	
	// calllists
	"calllists": {
		"allCount": {
			"state": ".all.count"
		},
		"allHTML": {
			"state": ".all.html"
		},
		"allJson": {
			"state": ".all.json"
		},
		"inboundCount": {
			"state": ".inbound.count"
		},
		"inboundHTML": {
			"state": ".inbound.html"
		},
		"inboundJson": {
			"state": ".inbound.json"
		},
		"missedCount": {
			"state": ".missed.count"
		},
		"missedHTML": {
			"state": ".missed.html"
		},
		"missedJson": {
			"state": ".missed.json"
		},
		"outboundCount": {
			"state": ".outbound.count"
		},
		"outboundHTML": {
			"state": ".outbound.html"
		},
		"outboundJson": {
			"state": ".outbound.json"
		}
	},
	
	// phonebook
	"phonebook": {
		"image": {
			"state": ".image"
		},
		"name": {
			"state": ".name"
		},
		"number": {
			"state": ".number"
		}
	},
	
	// devices
	/*
	"devices": {
		"active": {
			"state": ".active"
		},
		"lastActive": {
			"state": ".lastActive"
		},
		"lastActive-ts": {
			"state": ".lastActive-ts"
		},
		"lastIP": {
			"state": ".lastIP"
		},
		"lastInactive": {
			"state": ".lastInactive"
		},
		"lastInactive": {
			"state": ".lastInactive"
		},
		"lastMAC-address": {
			"state": ".lastMAC-address"
		}
	},
	*/
	
	// states
	"states": {
		"ab": {
			"state": ".ab"
		},
		"ip": {
			"state": ".externalIP"
		},
		"ipv6": {
			"state": ".externalIPv6"
		},
		"reboot": {
			"action": ".reboot",
			"actionElement": "IconButtonAction"
		},
		"reconnect": {
			"action": ".reconnectInternet",
			"actionElement": "IconButtonAction"
		},
		"wlan24": {
			"state": ".wlan24"
		},
		"wlan50": {
			"state": ".wlan50"
		}
	}
}

/**
 *
 *
 */
function root(objects, options) {
	const stateList = Object.keys(objects);
	const devices = {};
	const instances = [ ...new Set(stateList.map(stateId => stateId.match(/^tr-064\.(\d+)\.states\.externalIP$/)).filter(Boolean).map(match => Number(match[1]))) ];

	for (const instance of instances) {
		for (const key in STATE_MAPPING) {
			devices[key + '.' + instance] = devices[key + '.' + instance] || {
				'id': (namespace + '.' + instance + '-' + key).toLowerCase().replace(/ /g, '') + '_' + uuid(namespace + '.' + instance, '4eaf6392-6a70-4802-b343-5ff1a1673f39').substr(0, 5),
				'sourceId': namespace + '.' + instance + '.' + key,
				'name': namespace + '.' + instance + ' ' + key,
				'function': 'other',
				'room': '',
				'states': {}
			};

			for (const stateKey in STATE_MAPPING[key]) {
				const state = _rfdc(STATE_MAPPING[key][stateKey]);
				const stateId = namespace + '.' + instance + '.' + key + state.state;
				const actionId = namespace + '.' + instance + '.' + key + state.action;

				if (stateList.includes(stateId) || stateList.includes(actionId)) {
					state.state = state.state && '.' + key + state.state;
					state.action = state.action && '.' + key + state.action;
					devices[key + '.' + instance].states[stateKey] = state;
					devices[key + '.' + instance].room = getRoom(stateId, options.rooms);
				}
			}
		}

		for (const stateId of stateList) {
			const devicePrefix = namespace + '.' + instance + '.devices.';
			if (!stateId.startsWith(devicePrefix)) {
				continue;
			}

			const path = stateId.slice(devicePrefix.length);
			const separator = path.indexOf('.');
			if (separator < 0) {
				continue;
			}

			const deviceName = path.slice(0, separator);
			const stateKey = path.slice(path.lastIndexOf('.') + 1);
			if (!deviceName || [ 'lastActive-ts', 'lastInactive-ts' ].includes(stateKey)) {
				continue;
			}

			const deviceId = deviceName.toLowerCase().replace(/ /g, '');
			devices[deviceId + '.' + instance] = devices[deviceId + '.' + instance] || {
				'id': deviceId + '_' + uuid(namespace + '.' + instance + '.devices.' + deviceName, UUID_NAMESPACE).slice(0, 5),
				'sourceId': namespace + '.' + instance + '.devices.' + deviceName,
				'name': deviceName,
				'function': 'other',
				'states': {}
			};
			devices[deviceId + '.' + instance].states[stateKey] = stateId.replace(namespace + '.' + instance, '');
		}
	}

	for (const key in devices) {
		const instance = key.slice(key.lastIndexOf('.') + 1);
		devices[key].states = validateStates(devices[key].states, {
			'objects': objects,
			'list': stateList,
			'root': namespace + '.' + instance
		});
	}

	return Object.values(devices);
}

module.exports = { 'default': parserName, namespace, deviceObjectType, root };
