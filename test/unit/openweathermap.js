const assert = require('node:assert');
const weatherModule = require('../../lib/jarvis.server.modules.weather');

describe('OpenWeatherMap subscription', () => {
	const options = { 'latitude': 52.52, 'longitude': 13.4, 'oapikey': 'test-key', 'language': 'EN' };

	/**
	 * Fetches weather with mocked provider responses.
	 */
	async function getWeather(responses) {
		const server = {
			...weatherModule,
			'adapter': { 'log': { 'debug': () => {} } },
			'subscribedWeather': { 'openweathermap': {} },
			'request': (invoke, request) => Promise.resolve(request.url.includes('/onecall?') ? responses[0] : responses[1])
		};
		let result;
		await server.getWeather({ 'cb': value => { result = value; } }, 'openweathermap', options);
		return result;
	}

	it('accepts a forecast response containing list and maps its hours', async () => {
		const time = Math.floor(new Date(2026, 11, 7, 12).getTime() / 1000);
		const response = await getWeather([
			{ 'daily': [ { 'dt': time, 'temp': { 'day': 7, 'min': 2, 'max': 9 }, 'feels_like': { 'day': 5 }, 'pressure': 1012, 'weather': [ { 'icon': '10d' } ], 'wind_deg': 180, 'wind_speed': 5, 'wind_gust': 8 } ] },
			{ 'list': [ { 'dt_txt': '2026-12-07 15:00:00', 'weather': [ { 'icon': '10d', 'description': 'rain' } ], 'main': { 'temp': 6 }, 'rain': { '3h': 1.2 }, 'clouds': { 'all': 80 }, 'wind': { 'deg': 180, 'speed': 5, 'gust': 8 } } ] }
		]);

		assert.strictEqual(response.err, null);
		assert.strictEqual(response.weather.day[0].temp, 7);
		assert.strictEqual(response.weather.day[0].symbol_value, 'rain');
		assert.strictEqual(response.weather.day[0].hour[0].symbol_value, 'rain');
		assert.strictEqual(response.weather.day[0].hour[0].symbol_description, 'rain');
		assert.strictEqual(response.weather.day[0].hour[0].rain, 1.2);
		assert.strictEqual(response.weather.day[0].wind.speed, 18);
		assert.strictEqual(response.weather.day[0].wind.gusts, 28.8);
		assert.strictEqual(response.weather.day[0].hour[0].wind.speed, 18);
	});

	it('reports authentication failures instead of a generic error', async () => {
		const failure = new Error('Request failed with status code 401');
		failure.response = { 'status': 401 };
		const response = await getWeather([ failure, { 'list': [] } ]);

		assert.match(response.err.message, /API key and One Call API subscription/);
		assert.strictEqual(response.weather, null);
	});

	it('reports invalid forecast responses', async () => {
		const response = await getWeather([ { 'daily': [ {} ] }, { 'daily': [] } ]);

		assert.match(response.err.message, /Invalid weather response from OpenWeatherMap/);
		assert.strictEqual(response.weather, null);
	});

	it('maps OpenWeather day and night icons to the bundled icon set', async () => {
		const codes = [ '01d', '01n', '02d', '03n', '04d', '09n', '10d', '11n', '13d', '50n' ];
		const time = Math.floor(new Date(2026, 11, 7, 12).getTime() / 1000);
		const daily = { 'dt': time, 'temp': { 'day': 7, 'min': 2, 'max': 9 }, 'feels_like': { 'day': 5 }, 'weather': [ { 'icon': '01d' } ] };
		const list = codes.map(icon => ({
			'dt_txt': '2026-12-07 15:00:00',
			'weather': [ { icon } ],
			'main': { 'temp': 6 },
			'clouds': { 'all': 80 },
			'wind': { 'deg': 180, 'speed': 5 }
		}));
		const response = await getWeather([ { 'daily': [ daily ] }, { list } ]);

		assert.deepStrictEqual(response.weather.day[0].hour.map(hour => hour.symbol_value), [ 'clear-day', 'clear-night', 'partly-cloudy-day', 'cloudy', 'cloudy', 'showers', 'rain', 'thunderstorm', 'snow', 'fog' ]);
	});

	it('distinguishes conditions which share an OpenWeather icon', async () => {
		const time = Math.floor(new Date(2026, 11, 7, 12).getTime() / 1000);
		const daily = { 'dt': time, 'temp': {}, 'feels_like': {}, 'weather': [ { 'icon': '04d' } ] };
		const conditions = [ [ 300, '09d' ], [ 503, '10d' ], [ 511, '13d' ], [ 611, '13d' ], [ 602, '13d' ], [ 761, '50d' ], [ 781, '50d' ] ];
		const list = conditions.map(([ id, icon ]) => ({
			'dt_txt': '2026-12-07 15:00:00', 'weather': [ { id, icon } ],
			'main': {}, 'clouds': {}, 'wind': {}
		}));
		const response = await getWeather([ { 'daily': [ daily ] }, { list } ]);
		assert.deepStrictEqual(response.weather.day[0].hour.map(hour => hour.symbol_value), [ 'drizzle', 'rain-heavy', 'freezing-rain', 'sleet', 'snow-heavy', 'dust', 'tornado' ]);
	});

	it('reports an unknown provider icon instead of emitting a broken asset path', async () => {
		const daily = { 'dt': Math.floor(Date.now() / 1000), 'temp': {}, 'feels_like': {}, 'weather': [ { 'icon': '99d' } ] };
		const response = await getWeather([ { 'daily': [ daily ] }, { 'list': [] } ]);

		assert.match(response.err.message, /Unknown OpenWeatherMap weather icon/);
	});
});
