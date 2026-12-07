/*
 * Service worker of jarvis
 *
 * - The app shell (index.html and everything it references) is stored when the worker is installed, so that the app starts without a network.
 *   Together with the data cached by the app itself it is shown right away and connects in the background.
 * - Navigations ask the network first (so that updates arrive immediately) and fall back to the stored shell when offline or slow.
 * - Hash-named files are served from the cache; other assets are revalidated and remain available offline.
 * - Everything which is used to verify the installation (`app.hash.json`, `app.licences.json`) and everything from other origins is never cached.
 * - WebSockets (the connection to the adapter) are not handled by service workers.
 */
const VERSION = 'v5';
const SHELL_CACHE = 'jarvis-shell-' + VERSION;
const ASSET_CACHE = 'jarvis-assets-' + VERSION;
const MAX_ASSETS = 400;
const NAVIGATION_TIMEOUT = 4000;

const SCOPE = self.registration.scope;
const INDEX = SCOPE + 'index.html';
const NEVER_CACHE = /\/(sw\.js|app\.hash\.json|app\.licences\.json)(\?|$)/;
const IMMUTABLE = /\/(js|assets|fonts|icons)\/|\.(png|ico|svg|woff2?|ttf|otf|webp|jpe?g|gif)(\?|$)/i;
const HASHED_ASSET = /\/(?:js|assets)\/[^/]*-[a-z0-9_-]{8}\.[a-z0-9]+$/i;

/**
 * Store the shell: index.html and all scripts / styles it references.
 */
const precache = async () => {
	const shell = await caches.open(SHELL_CACHE);
	const assets = await caches.open(ASSET_CACHE);

	const response = await fetch(INDEX, { 'cache': 'reload' });
	if (!response.ok) {
		throw new Error('Could not retrieve ' + INDEX);
	}

	const html = await response.clone().text();
	await shell.put(SCOPE, response.clone());
	await shell.put(INDEX, response);

	const urls = [ ...html.matchAll(/(?:src|href)\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>"']+))/g) ]
		.map(match => new URL(match[1] || match[2] || match[3], SCOPE).href)
		.filter(url => url.startsWith(SCOPE) && !NEVER_CACHE.test(url) && /\.(js|css|png|ico|webmanifest)(\?|$)/i.test(url));

	await Promise.allSettled([ ...new Set(urls) ].map(url => url.endsWith('.webmanifest') ? shell.add(url) : assets.add(url)));
};

self.addEventListener('install', event => {
	event.waitUntil(precache().catch(error => console.warn('Service worker: precaching failed', error)));
	self.skipWaiting();
});

self.addEventListener('activate', event => {
	event.waitUntil(
		caches.keys()
			.then(keys => Promise.all(keys.filter(key => key.startsWith('jarvis-') && key !== SHELL_CACHE && key !== ASSET_CACHE).map(key => caches.delete(key))))
			.then(() => self.clients.claim())
	);
});

const trim = async cache => {
	const keys = await cache.keys();
	await Promise.all(keys.slice(0, Math.max(0, keys.length - MAX_ASSETS)).map(key => cache.delete(key)));
};

const fromNetworkFirst = async request => {
	const cache = await caches.open(SHELL_CACHE);

	try {
		const response = await Promise.race([
			fetch(request, { 'cache': 'no-cache' }),
			new Promise((resolve, reject) => setTimeout(() => reject(new Error('timeout')), NAVIGATION_TIMEOUT))
		]);

		if (response.ok) {
			cache.put(INDEX, response.clone());
		}

		return response;
	}
	catch (error) {
		return (await cache.match(INDEX)) || (await cache.match(SCOPE)) || Response.error();
	}
};

const fromCache = async request => {
	const cache = await caches.open(ASSET_CACHE);
	const cached = await cache.match(request);

	if (cached) {
		return cached;
	}

	const response = await fetch(request);

	if (response.ok && response.type === 'basic') {
		cache.put(request, response.clone()).then(() => trim(cache));
	}

	return response;
};

const revalidateAsset = async request => {
	const cache = await caches.open(ASSET_CACHE);

	try {
		const response = await Promise.race([
			fetch(request, { 'cache': 'no-cache' }),
			new Promise((resolve, reject) => setTimeout(() => reject(new Error('timeout')), NAVIGATION_TIMEOUT))
		]);

		if (response.ok && response.type === 'basic') {
			await cache.put(request, response.clone());
			await trim(cache);
		}

		return response;
	}
	catch (error) {
		return (await cache.match(request)) || Response.error();
	}
};

self.addEventListener('fetch', event => {
	const { request } = event;
	const url = new URL(request.url);

	if (request.method !== 'GET' || url.origin !== self.location.origin || !request.url.startsWith(SCOPE) || NEVER_CACHE.test(request.url)) {
		return;
	}

	if (request.mode === 'navigate') {
		event.respondWith(fromNetworkFirst(request));
	}
	else if (IMMUTABLE.test(url.pathname)) {
		event.respondWith(HASHED_ASSET.test(url.pathname) ? fromCache(request) : revalidateAsset(request));
	}
});
