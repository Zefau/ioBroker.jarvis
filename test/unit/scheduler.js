const assert = require('node:assert');
const cron = require('node-cron');
const JarvisServer = require('../../lib/jarvis.server');

describe('Scheduled adapter tasks', () => {
	let server;
	let originalSchedule;
	let callbacks;

	beforeEach(() => {
		originalSchedule = cron.schedule;
		callbacks = {};
		cron.schedule = (expression, callback) => {
			callbacks[expression] = callback;
			return originalSchedule(expression, callback);
		};

		server = new JarvisServer({
			'config': { 'scheduledHour': 12, 'scheduledMinute': 37 },
			'log': { 'debug': () => {} },
			'requireLog': () => {},
			'on': () => {},
			'setInterval': () => 1,
			'clearInterval': () => {},
			'subscribeForeignStates': () => {},
			'subscribeForeignObjects': () => {}
		});
	});

	afterEach(() => {
		server.close();
		cron.schedule = originalSchedule;
	});

	it('uses the scheduled date for weather and history updates and destroys the task on shutdown', () => {
		const scheduledDate = new Date(2026, 11, 7, 12, 15);
		const refreshed = [];
		server.broadcast = () => {};
		server.refreshWeather = date => refreshed.push(date);
		server.refreshHistory = key => refreshed.push(key);
		server.subscribedHistory = {
			'temperature': {
				'stateId': 'sensor.temperature',
				'options': { 'timeType': 'review', 'timeReviewUnit': 'hours' },
				'clients': [ 'one' ]
			}
		};

		server.listen();
		const task = server.schedulers.updater;
		callbacks['*/1 * * * *']({ 'date': scheduledDate });

		assert.deepStrictEqual(refreshed, [ scheduledDate, 'temperature' ]);
		server.close();
		assert.strictEqual(task.getStatus(), 'destroyed');
	});

	it('schedules Pro verification at the configured local time and stops it on shutdown', () => {
		let verifications = 0;
		server.verifyProLicence = () => {
			verifications++;
			return Promise.resolve();
		};

		server.pro();
		const task = server.schedulers.verifyProLicence;
		const next = task.getNextRun();

		assert.strictEqual(next.getHours(), 12);
		assert.strictEqual(next.getMinutes(), 37);
		callbacks['37 12 * * *']({});
		assert.strictEqual(verifications, 2);
		server.close();
		assert.strictEqual(task.getStatus(), 'destroyed');
	});
});
