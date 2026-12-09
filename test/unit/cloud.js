const assert = require('node:assert');
const cloudModule = require('../../lib/jarvis.server.cloud');

describe('Cloud device discovery', () => {
	it('uses Alexa V3 device IDs from browse3 entries', async () => {
		const server = {
			...cloudModule,
			'adapter': {
				'log': { 'debug': () => {} },
				'sendTo': (adapter, command, options, cb) => cb([
					{ 'id': 'friendly-device-id', 'friendlyName': 'Friendly Device' },
					{ 'id': '', 'friendlyName': 'Missing ID' },
					{}
				])
			},
			'cache': { 'CloudDevices': { 'data': [], 'ts': 0 } },
			'broadcast': () => {}
		};

		const devices = await server.getCloudDevices();

		assert.deepStrictEqual(devices, [ 'friendly-device-id' ]);
	});

	it('ignores browse3 entries without appliance details', async () => {
		const server = {
			...cloudModule,
			'adapter': {
				'log': { 'debug': () => {} },
				'sendTo': (adapter, command, options, cb) => cb([
					{ 'additionalApplianceDetails': { 'id': 'device.with-id' } },
					{ 'additionalApplianceDetails': { 'names': { 'device.with-name': true } } },
					{},
					{ 'additionalApplianceDetails': null },
					{ 'additionalApplianceDetails': { 'names': null } }
				])
			},
			'cache': { 'CloudDevices': { 'data': [], 'ts': 0 } },
			'broadcast': () => {}
		};

		const devices = await server.getCloudDevices();

		assert.deepStrictEqual(devices, [ 'device.with-id', 'device.with-name' ]);
	});

	it('uses an empty device list when browse3 returns no array', async () => {
		const server = {
			...cloudModule,
			'adapter': {
				'log': { 'debug': () => {} },
				'sendTo': (adapter, command, options, cb) => cb(null)
			},
			'cache': { 'CloudDevices': { 'data': [ 'previous.device' ], 'ts': 0 } },
			'broadcast': () => {}
		};

		const devices = await server.getCloudDevices();

		assert.deepStrictEqual(devices, []);
	});
});
