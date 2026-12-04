const assert = require('node:assert/strict');
const { getIPv4Address } = require('../lib/helpers');

describe('getIPv4Address', () => {
	it('returns the first non-loopback IPv4 address', () => {
		const interfaces = {
			loopback: [
				{ address: '127.0.0.1', family: 'IPv4' }
			],
			ethernet: [
				{ address: '192.168.1.20', family: 'IPv4' },
				{ address: '10.0.0.2', family: 'IPv4' }
			]
		};

		assert.equal(getIPv4Address(interfaces), '192.168.1.20');
	});

	it('falls back to the IPv4 loopback address when no IPv4 interface exists', () => {
		const interfaces = {
			loopback: [
				{ address: '::1', family: 'IPv6' }
			]
		};

		assert.equal(getIPv4Address(interfaces), '127.0.0.1');
	});
});
