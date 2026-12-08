const assert = require('node:assert');
const weatherModule = require('../../lib/jarvis.server.modules.weather');

const start = new Date(2026, 11, 7).getTime();
const forecast = {
	'temperature': { 'min': 3, 'max': 9 },
	'wind': { 'direction': 'NW', 'speed': 12, 'gust': 24 },
	'precipitation': { 'total': 1.2 },
	'pressure': 1012
};

/**
 * Creates representative Meteored v2 responses with symbol metadata.
 */
function responses() {
	return {
		'forecast/v2/daily/place': { 'ok': true, 'expiracion': Date.now() + 3600000, 'data': { 'days': [
			{ ...forecast, 'start': start, 'symbol': 100 },
			{ ...forecast, 'start': start + 86400000, 'symbol': 200 }
		] } },
		'forecast/v2/hourly/place': { 'ok': true, 'expiracion': Date.now() + 3600000, 'data': { 'hours': [
			{ ...forecast, 'end': (start + 3600000) / 1000, 'symbol': { 'value': 100, 'night': true }, 'temperature': { 'value': 4, 'feels_like': 2 }, 'clouds': 10 },
			{ ...forecast, 'end': start + 86400000, 'symbol': { 'value': 200, 'night': false }, 'temperature': { 'value': 5 } }
		] } },
		'doc/v1/forecast/symbol': { 'ok': true, 'expiracion': Date.now() + 3600000, 'data': { 'symbols': [
			{ 'id': 100, 'day': { 'long': 'Clear sky' }, 'night': { 'long': 'Clear sky' } },
			{ 'id': 200, 'day': { 'long': 'Thunderstorm with hail' } }
		] } }
	};
}

/**
 * Builds an adapter fixture and records the actual request options.
 */
function serverFixture(data = responses()) {
	const requests = [];
	const server = {
		...weatherModule,
		'adapter': { 'log': { 'debug': () => {} } },
		'subscribedWeather': {},
		'request': async (invoke, options) => {
			assert.strictEqual(invoke, null);
			requests.push(options);
			const path = options.url.replace('https://api.meteored.com/api/', '');
			assert.ok(path in data, 'Unexpected API endpoint: ' + path);
			return data[path];
		}
	};
	return { server, requests };
}

const options = { 'service': 'meteored', 'meteoredApiKey': 'test-key', 'meteoredLocation': 'place' };

describe('Meteored API v2', () => {
	const originalNow = Date.now;
	beforeEach(() => { Date.now = () => start + 30 * 60 * 1000; });
	afterEach(() => { Date.now = originalNow; });

	it('requests v2 with header authentication and maps weather, wind and hourly boundaries', async () => {
		const { server, requests } = serverFixture();
		let result;
		await server.subscribeWeather({ 'clientId': 'one', 'cb': value => { result = value; } }, 'meteored', options);
		assert.strictEqual(result.err, null);
		assert.strictEqual(requests.length, 3);
		assert.ok(requests.every(request => request.headers['x-api-key'] === 'test-key' && !request.url.includes('test-key')));
		assert.strictEqual(result.weather.day[0].symbol_value, 'clear-day');
		assert.strictEqual(result.weather.day[0].hour[0].symbol_value, 'clear-night');
		assert.strictEqual(result.weather.day[0].hour[0].temp, 4);
		assert.deepStrictEqual(result.weather.day[0].wind, { 'dir': 'NW', 'speed': 12, 'gusts': 24 });
		assert.strictEqual(result.weather.day[0].hour.length, 2);
		assert.strictEqual(result.weather.day[1].hour.length, 0);
		assert.strictEqual(result.weather.day[1].symbol_value, 'thunderstorm-hail');
	});

	it('honors API expiry and reloads an expired forecast', async () => {
		const { server, requests } = serverFixture();
		await server.subscribeWeather({ 'clientId': 'one', 'cb': () => {} }, 'meteored', options);
		await server.getWeather({ 'cb': () => {} }, 'meteored', options);
		assert.strictEqual(requests.length, 3);
		server.meteoredCache.responses['forecast/v2/hourly/place'].expires = 0;
		await server.getWeather({ 'cb': () => {} }, 'meteored', options);
		assert.strictEqual(requests.length, 4);
	});

	it('refetches when the configured API key changes', async () => {
		const { server, requests } = serverFixture();
		await server.subscribeWeather({ 'clientId': 'one', 'cb': () => {} }, 'meteored', options);
		await server.subscribeWeather({ 'clientId': 'two', 'cb': () => {} }, 'meteored', { ...options, 'meteoredApiKey': 'new-key' });
		assert.strictEqual(requests.length, 6);
		assert.strictEqual(requests[3].headers['x-api-key'], 'new-key');
		assert.deepStrictEqual(server.subscribedWeather.meteored.clients, [ 'one', 'two' ]);
	});

	it('reports missing configuration without making API requests', async () => {
		const { server, requests } = serverFixture();
		let result;
		await server.subscribeWeather({ 'clientId': 'one', 'cb': value => { result = value; } }, 'meteored', {});
		assert.match(result.err.message, /API key and location hash/);
		assert.strictEqual(result.weather, null);
		assert.strictEqual(requests.length, 0);
	});

	it('reports denied access without returning an Axios error containing credentials', async () => {
		const data = responses();
		const error = new Error('secret request details');
		error.response = { 'status': 401 };
		error.config = { 'headers': { 'x-api-key': 'test-key' } };
		data['forecast/v2/daily/place'] = error;
		const { server } = serverFixture(data);
		let result;
		await server.subscribeWeather({ 'clientId': 'one', 'cb': value => { result = value; } }, 'meteored', options);
		assert.match(result.err.message, /API key and API v2 subscription/);
		assert.strictEqual(result.err.config, undefined);
		assert.strictEqual(result.weather, null);
	});

	it('rejects invalid payloads and unknown symbols instead of rendering misleading conditions', () => {
		const data = responses();
		const daily = data['forecast/v2/daily/place'];
		const hourly = data['forecast/v2/hourly/place'];
		const symbols = data['doc/v1/forecast/symbol'];
		assert.throws(() => weatherModule.mapMeteoredWeather({}, hourly, symbols), /Invalid weather response/);
		daily.data.days[0].symbol = 999;
		assert.throws(() => weatherModule.mapMeteoredWeather(daily, hourly, symbols), /Unknown Meteored weather symbol/);
	});

	it('excludes elapsed forecast hours from the current conditions', () => {
		const data = responses();
		Date.now = () => start + 2 * 3600000;
		const weather = weatherModule.mapMeteoredWeather(data['forecast/v2/daily/place'], data['forecast/v2/hourly/place'], data['doc/v1/forecast/symbol']);
		assert.strictEqual(weather.day[0].hour.length, 1);
		assert.strictEqual(weather.day[0].hour[0].temp, 5);
	});
});
