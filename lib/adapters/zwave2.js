const { validateStates, parseDefault, getRoom } = require('../jarvis.server.importer.js');
const _rfdc = require('rfdc/default');

const parserName = 'Z-Wave 2';
const namespace = 'zwave2';

const deviceObjectType = 'device';

/*
 * State Mapping
 */
const STATE_MAPPING = {
	
	// heating
	"thermostat": {
		"valve": {
			"state": ".Multilevel_Switch.currentValue",
			"unit": "%",
			"icon": "rotate-right"
		},
		"mode": {
			"state": ".Thermostat_Mode.mode",
			"action": ".Thermostat_Mode.mode",
			"icon": {
				"0": "radiator-off",
				"1": "radiator",
				"11": "radiator-disabled",
				"15": "radiator"
			}
		},
		"setTemperatureEnergySave": {
			"state": ".Thermostat_Setpoint.setpoint_energySaveHeating",
			"action": ".Thermostat_Setpoint.setpoint_energySaveHeating",
			"unit": "°C",
			"icon": "radiator-disabled"
		},
		"temperature": {
			"state": ".Multilevel_Sensor.airTemperature"
		},
		"setTemperature": {
			"state": ".Thermostat_Setpoint.setpoint_heating",
			"action": ".Thermostat_Setpoint.setpoint_heating"
		}
	}
}

/**
 *
 *
 */
function parse(deviceStructure, options) {
	return new Promise(resolve => {
		const obj = deviceStructure.objects[deviceStructure.root];
		
		const device = {
			'name': obj.common.name,
			'function': 'other',
			'room': getRoom(deviceStructure),
			'states': {
				'reachability': '.alive',
				'battery': '.Battery.level',
				'firmware': '.Version.firmwareVersions'
			}
		}
		
		// state by function
		if (obj.native && obj.native.type && obj.native.type.generic && STATE_MAPPING[obj.native.type.generic.toLowerCase()] !== undefined) {
			// device function
			const functionMapping = {
				'thermostat': 'heating'
			}
			
			device.function = functionMapping[obj.native.type.generic.toLowerCase()];
			
			// add states
			device.states = {
				...device.states,
				..._rfdc(STATE_MAPPING[obj.native.type.generic.toLowerCase()])
			}
			
		}

		device.states = validateStates(device.states, deviceStructure);
		const mappedStates = { ...device.states };

		parseDefault(deviceStructure, { ...options, 'preserveStatePaths': true }, device).then(parsed => resolve({
			...parsed,
			'states': { ...parsed.states, ...mappedStates }
		}));
	});
}

module.exports = { 'default': parserName, namespace, deviceObjectType, parse };
