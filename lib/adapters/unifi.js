const { v5: uuid } = require('uuid');
const _rfdc = require('rfdc/default');

const { validateStates, getRoom } = require('../jarvis.server.importer.js');

const parserName = 'UniFi';
const namespace = 'unifi';
const deviceObjectType = 'state';

/*
 * State Mapping
 */
const STATE_MAPPING = {
	
	// health channel
	"health": {
		"lan.lan_ip": {
			"state": ".lan.lan_ip"
		},
		"lan.num_guest": {
			"state": ".lan.num_guest"
		},
		"lan.num_iot": {
			"state": ".lan.num_iot"
		},
		"lan.num_user": {
			"state": ".lan.num_user"
		},
		"lan.rx_bytes": {
			"state": ".lan.rx_bytes-r"
		},
		"lan.status": {
			"state": ".lan.status"
		},
		"lan.subsystem": {
			"state": ".lan.subsystem"
		},
		"lan.tx_bytes": {
			"state": ".lan.tx_bytes-r"
		},
		"vpn.status": {
			"state": ".vpn.status"
		},
		"vpn.subsystem": {
			"state": ".vpn.subsystem"
		},
		"wan.wan_ip": {
			"state": ".wan.wan_ip"
		},
		"wan.rx_bytes": {
			"state": ".wan.rx_bytes-r"
		},
		"wan.status": {
			"state": ".wan.status"
		},
		"wan.subsystem": {
			"state": ".wan.subsystem"
		},
		"wan.tx_bytes": {
			"state": ".wan.tx_bytes-r"
		},
		"wlan.num_guest": {
			"state": ".wlan.num_guest"
		},
		"wlan.num_iot": {
			"state": ".wlan.num_iot"
		},
		"wlan.num_user": {
			"state": ".wlan.num_user"
		},
		"wlan.rx_bytes": {
			"state": ".wlan.rx_bytes-r"
		},
		"wlan.status": {
			"state": ".wlan.status"
		},
		"wlan.subsystem": {
			"state": ".wlan.subsystem"
		},
		"wlan.tx_bytes": {
			"state": ".wlan.tx_bytes-r"
		},
		
		"www.latency": {
			"state": ".www.latency"
		},
		"www.rx_bytes": {
			"state": ".www.rx_bytes-r"
		},
		"www.status": {
			"state": ".www.status"
		},
		"www.subsystem": {
			"state": ".www.subsystem"
		},
		"www.tx_bytes": {
			"state": ".www.tx_bytes-r"
		},
		"www.uptime": {
			"state": ".www.uptime"
		},
		"www.xput_down": {
			"state": ".www.xput_down"
		},
		"www.xput_up": {
			"state": ".www.xput_up"
		},
		"www.speedtest.lastrun": {
			"state": ".www.speedtest.lastrun"
		},
		"www.speedtest.ping": {
			"state": ".www.speedtest.ping"
		},
		"www.speedtest.status": {
			"state": ".www.speedtest.status"
		}
	},
	
	// sysinfo channel
	"sysinfo": {
		"update_available": {
			"state": ".update_available"
		},
		"version": {
			"state": ".version"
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
	const instances = [ ...new Set(stateList.map(stateId => stateId.match(/^unifi\.(\d+)\.info\.connection$/)).filter(Boolean).map(match => Number(match[1]))) ];

	for (const instance of instances) {
		const root = namespace + '.' + instance;
		devices[root] = {
			'id': root.toLowerCase().replace(/ /g, '') + '_' + uuid(root, '4eaf6392-6a70-4802-b343-5ff1a1673f39').substr(0, 5),
			'sourceId': root,
			'name': root,
			'function': 'other',
			'room': getRoom(root, options.rooms),
			'states': {}
		};

		for (const folder in STATE_MAPPING) {
			for (const stateKey in STATE_MAPPING[folder]) {
				const state = _rfdc(STATE_MAPPING[folder][stateKey]);
				const stateId = root + '.default.' + folder + state.state;

				if (stateList.includes(stateId)) {
					state.state = '.default.' + folder + state.state;
					devices[root].states[folder + '-' + stateKey] = state;
				}
			}
		}

		for (const stateId of stateList) {
			for (const key of [ 'devices', 'clients' ]) {
				const prefix = root + '.default.' + key + '.';
				if (!stateId.startsWith(prefix)) {
					continue;
				}

				const devicePath = stateId.slice(prefix.length);
				const separator = devicePath.indexOf('.');
				if (separator < 0) {
					continue;
				}

				const sourceName = devicePath.slice(0, separator);
				const stateKey = devicePath.slice(separator + 1).replace(/\./g, '-');
				const sourceId = prefix + sourceName;
				const object = objects[sourceId];
				const deviceName = (object && object.common && object.common.name) || sourceName;

				devices[sourceId] = devices[sourceId] || {
					'id': sourceName.toLowerCase().replace(/ /g, '') + '_' + uuid(sourceId, '4eaf6392-6a70-4802-b343-5ff1a1673f39').substr(0, 5),
					'sourceId': sourceId,
					'name': deviceName,
					'function': 'other',
					'room': getRoom(sourceId, options.rooms),
					'states': {}
				};
				devices[sourceId].states[stateKey] = stateId.replace(root, '');
			}
		}
	}

	for (const device of Object.values(devices)) {
		const instance = device.sourceId.split('.')[1];
		device.states = validateStates(device.states, { 'objects': objects, 'list': stateList, 'root': namespace + '.' + instance });
	}

	return Object.values(devices);
}

module.exports = { 'default': parserName, namespace, deviceObjectType, root };
