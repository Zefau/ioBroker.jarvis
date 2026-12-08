const assert = require('node:assert');
const JarvisServer = require('../../lib/jarvis.server');
const weatherModule = require('../../lib/jarvis.server.modules.weather');
const { mapOpenMeteoWeather, mapBrightSkyWeather } = weatherModule;

describe('Weather data normalization', () => {
	it('uses Open-Meteo current conditions before the remaining hourly forecast', () => {
		const weather = mapOpenMeteoWeather({
			'current': {
				'time': '2026-12-07T16:45',
				'temperature_2m': 8,
				'apparent_temperature': 5,
				'precipitation': 0.2,
				'weather_code': 51,
				'is_day': 0,
				'pressure_msl': 1012,
				'wind_speed_10m': 12,
				'wind_direction_10m': 180,
				'wind_gusts_10m': 18
			},
			'hourly': {
				'time': [ '2026-12-07T00:00', '2026-12-07T17:00' ],
				'temperature_2m': [ 4, 7 ],
				'precipitation': [ 0, 0.5 ],
				'cloud_cover': [ 80, 90 ],
				'weather_code': [ 3, 61 ],
				'is_day': [ 0, 0 ],
				'wind_speed_10m': [ 4, 10 ],
				'wind_direction_10m': [ 90, 180 ],
				'wind_gusts_10m': [ 8, 15 ]
			},
			'daily': {
				'time': [ '2026-12-07' ],
				'weather_code': [ 61 ],
				'temperature_2m_max': [ 9 ],
				'temperature_2m_min': [ 2 ],
				'precipitation_sum': [ 1.2 ],
				'wind_speed_10m_max': [ 12 ],
				'wind_direction_10m_dominant': [ 180 ],
				'wind_gusts_10m_max': [ 20 ]
			}
		}, 'DE');

		assert.strictEqual(weather.day[0].hour[0].interval, '16:45');
		assert.strictEqual(weather.day[0].hour[0].temp, 8);
		assert.strictEqual(weather.day[0].hour[1].interval, '17:00');
		assert.strictEqual(weather.day[0].symbol_description, 'Leichter Regen');
		assert.strictEqual(weather.day[0].date, '20261207');
	});

	it('uses Bright Sky current observations and excludes elapsed forecast hours', () => {
		const weather = mapBrightSkyWeather({
			'weather': [
				{
					'timestamp': '2026-12-07T16:00:00+01:00',
					'temperature': 7,
					'precipitation': 0,
					'wind_speed': 5,
					'wind_direction': 90,
					'wind_gust_speed': 8,
					'cloud_cover': 20,
					'pressure_msl': 1010,
					'icon': 'sunny',
					'condition': 'dry'
				},
				{
					'timestamp': '2026-12-07T17:00:00+01:00',
					'temperature': 6,
					'precipitation': 1,
					'wind_speed': 8,
					'wind_direction': 180,
					'wind_gust_speed': 12,
					'cloud_cover': 90,
					'pressure_msl': 1008,
					'icon': 'rain',
					'condition': 'rain'
				},
				{
					'timestamp': '2026-12-08T09:00:00+01:00',
					'temperature': 4,
					'precipitation': 0,
					'wind_speed': 3,
					'wind_direction': 270,
					'wind_gust_speed': 5,
					'cloud_cover': 40,
					'pressure_msl': 1011,
					'icon': 'cloudy',
					'condition': 'dry'
				}
			]
		}, {
			'weather': {
				'timestamp': '2026-12-07T16:30:00+01:00',
				'temperature': 8,
				'precipitation_60': 0.2,
				'wind_speed_10': 6,
				'wind_direction_10': 200,
				'wind_gust_speed_10': 10,
				'cloud_cover': 50,
				'pressure_msl': 1012,
				'icon': 'partly-cloudy-day',
				'condition': 'dry'
			}
		}, 'DE');

		assert.strictEqual(weather.day[0].hour[0].interval, '16:30');
		assert.strictEqual(weather.day[0].hour[0].temp, 8);
		assert.strictEqual(weather.day[0].hour.length, 2);
		assert.strictEqual(weather.day[0].hour[1].interval, '17:00');
		assert.strictEqual(weather.day[0].hour[0].symbol_description, 'Teilweise bewölkt');
		assert.strictEqual(weather.day[1].date, '20261208');
		assert.strictEqual(weather.day[1].tempmax, 4);
	});

	it('maps Open-Meteo conditions and day/night separately', () => {
		const codes = [ 0, 1, 45, 51, 56, 61, 65, 75, 80, 95, 96 ];
		const weather = mapOpenMeteoWeather({
			'current': { 'time': '2026-12-07T00:00', 'weather_code': 0, 'is_day': 0 },
			'hourly': {
				'time': codes.map((code, index) => '2026-12-07T' + String(index + 1).padStart(2, '0') + ':00'),
				'weather_code': codes, 'is_day': codes.map(() => 0),
				'temperature_2m': [], 'precipitation': [], 'cloud_cover': [],
				'wind_direction_10m': [], 'wind_speed_10m': [], 'wind_gusts_10m': []
			},
			'daily': {
				'time': [ '2026-12-07' ], 'weather_code': [ 0 ],
				'temperature_2m_max': [], 'temperature_2m_min': [], 'precipitation_sum': [],
				'wind_direction_10m_dominant': [], 'wind_speed_10m_max': [], 'wind_gusts_10m_max': []
			}
		});
		assert.strictEqual(weather.day[0].symbol_value, 'clear-day');
		assert.deepStrictEqual(weather.day[0].hour.map(hour => hour.symbol_value), [
			'clear-night', 'clear-night', 'partly-cloudy-night', 'fog', 'drizzle', 'freezing-rain',
			'rain', 'rain-heavy', 'snow-heavy', 'showers', 'thunderstorm', 'thunderstorm-hail'
		]);
	});

	it('maps Bright Sky night, hail and wind symbols without guessing unknown conditions', () => {
		const icons = [ 'clear-night', 'partly-cloudy-night', 'hail', 'wind', 'unknown' ];
		const current = { 'timestamp': '2026-12-07T00:00:00Z', 'icon': icons[0] };
		const weather = mapBrightSkyWeather({
			'weather': icons.map((icon, index) => ({
				'timestamp': '2026-12-07T' + String(index + 1).padStart(2, '0') + ':00:00Z', icon
			}))
		}, { 'weather': current });
		assert.deepStrictEqual(weather.day[0].hour.map(hour => hour.symbol_value), [
			'clear-night', 'clear-night', 'partly-cloudy-night', 'hail', 'wind', 'unknown'
		]);
	});

	it('rejects incomplete provider responses', () => {
		assert.throws(() => mapOpenMeteoWeather({}), /Invalid response from Open-Meteo/);
		assert.throws(() => mapBrightSkyWeather({}, {}), /Invalid response from Bright Sky/);
	});

	it('returns a single normalized DasWetter subscription response', async () => {
		const results = [];
		const server = {
			...weatherModule,
			'adapter': { 'log': { 'debug': () => {} } },
			'subscribedWeather': {},
			'request': (invoke) => {
				assert.strictEqual(invoke, null);
				return Promise.resolve({ 'day': { 'first': { 'date': '20261207', 'symbol_value': '4', 'hour': [ { 'symbol_value': '22' } ] } } });
			}
		};

		await server.subscribeWeather({ 'cb': value => results.push(value), 'clientId': 'one' }, 'wetter.com', {});
		assert.strictEqual(results.length, 1);
		assert.strictEqual(results[0].weather.day[0].date, '20261207');
		assert.strictEqual(results[0].weather.day[0].symbol_value, 'cloudy');
		assert.strictEqual(results[0].weather.day[0].hour[0].symbol_value, 'sleet');
		assert.strictEqual(results[0].err, null);
	});

	it('registers the weather methods on the server', () => {
		const server = new JarvisServer({});

		assert.strictEqual(server.getWeather, weatherModule.getWeather);
		assert.strictEqual(server.subscribeWeather, weatherModule.subscribeWeather);
		assert.strictEqual(server.refreshWeather, weatherModule.refreshWeather);
	});

	it('refreshes an active weather subscription using its configured service', () => {
		const calls = [];
		const server = {
			...weatherModule,
			'adapter': {
				'log': { 'debug': () => {}, 'warn': message => { throw new Error(message); } },
				'getState': (id, cb) => cb(null, { 'val': JSON.stringify({ 'widgets': { 'one': { 'module': 'Weather', 'config': { 'service': 'open-meteo' } } } }) })
			},
			'subscribedWeather': { 'open-meteo': { 'options': { 'service': 'open-meteo' }, 'clients': [ 'one' ], 'weather': {} } },
			'getWeather': (invoke, key, options) => calls.push({ key, options })
		};

		server.refreshWeather(new Date(2026, 11, 7, 12, 5));
		assert.strictEqual(calls.length, 1);
		assert.strictEqual(calls[0].key, 'open-meteo');
	});
});
