import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { CONSENT_MODE_BOOTSTRAP } from '../src/lib/consentBootstrap.mjs';
import { CONSENT_CONFIG as config, parseConsent } from '../src/lib/consent.mjs';

const now = Date.now();
let bootstrap = CONSENT_MODE_BOOTSTRAP;
if (process.argv.includes('--built')) {
    const html = readFileSync('.next/server/app/sv.html', 'utf8');
    assert.equal(/<script[^>]+src=["'][^"']*googletagmanager/.test(html), false);
    assert.equal(/<noscript[\s\S]*?googletagmanager/.test(html), false);
    const script = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)]
        .map(match => match[1]).find(value => value.includes('google-consent-mode'));
    const self = { __next_s: [] };
    vm.runInNewContext(script, { self });
    bootstrap = self.__next_s.find(entry => entry[1]?.id === 'google-consent-mode')[1].children;
}
const choice = (analytics, changes = {}) => JSON.stringify({ version: config.version, policy: config.policy,
    analytics, savedAt: now - 1000, expiresAt: now + 60000, ...changes });
function storage(initial = {}) {
    const values = new Map(Object.entries(initial));
    return { getItem(key) { return values.get(key) ?? null; }, setItem(key, value) { values.set(key, value); }, removeItem(key) { values.delete(key); } };
}
function browser(initial = {}, cookies = '_ga=old; _ga_50ZS3FYVBM=old; booking=keep') {
    const listeners = new Map(); const timers = new Map(); let timerId = 0;
    const scripts = []; const writes = []; let reloads = 0;
    const jar = new Map(cookies.split(';').filter(Boolean).map(part => part.trim().split('=')));
    const addEventListener = (name, callback) => {
        if (!listeners.has(name)) listeners.set(name, []);
        listeners.get(name).push(callback);
    };
    const document = { head: { appendChild: value => scripts.push(value) },
        createElement: () => ({}), addEventListener };
    Object.defineProperty(document, 'cookie', {
        get: () => [...jar].map(([key, value]) => key + '=' + value).join('; '),
        set: value => { writes.push(value); const name = value.split('=')[0]; if (value.includes('Max-Age=0')) jar.delete(name); },
    });
    const win = { document, localStorage: storage(initial), sessionStorage: storage(),
        location: { hostname: 'www.fuegodanceschool.se', pathname: '/sv/courses/', reload: () => reloads++ },
        Event: class { constructor(type) { this.type = type; } }, addEventListener,
        dispatchEvent: event => { for (const listener of listeners.get(event.type) || []) listener(event); },
        setTimeout: callback => { timers.set(++timerId, callback); return timerId; }, clearTimeout: id => timers.delete(id) };
    win.window = win;
    vm.runInNewContext(bootstrap, win);
    return { win, scripts, jar, writes, timers, get reloads() { return reloads; } };
}
const optOut = 'ga-disable-' + config.measurementId;
assert.equal(parseConsent(choice(true))?.analytics, true);
for (const raw of [null, '{', 'all', 'custom', choice(true, { version: 1 }), choice(true, { policy: 'old' }),
    choice('true'), choice(true, { savedAt: now + 99999 }), choice(true, { expiresAt: now - 1 }),
    choice(true, { expiresAt: now + config.choiceLifetimeMs + 99999 })]) assert.equal(parseConsent(raw), null);

const fresh = browser({ cookieConsent: 'all', cookiePreferences: '{"analytics":true}' });
fresh.win.fuegoConsent.start('GTM-5MHP987L');
assert.equal(fresh.scripts.length, 0, 'legacy approvals cannot load tags');
assert.equal(fresh.win[optOut], true);
assert.equal(fresh.jar.has('_ga'), false);
assert.equal(fresh.jar.get('booking'), 'keep');
assert.ok(fresh.writes.some(value => value.includes('domain=.fuegodanceschool.se')));
assert.ok(fresh.writes.some(value => value.includes('path=/sv/courses/')));
assert.equal(fresh.win.fuegoConsent.save(false), true);
fresh.win.fuegoConsent.start('GTM-5MHP987L');
assert.equal(fresh.scripts.length, 0);

// Model the React subscriber and Strict Mode calling start repeatedly.
fresh.win.addEventListener('fuego-consent-change', () => fresh.win.fuegoConsent.start('GTM-5MHP987L'));
fresh.win.dataLayer.push({ event: 'generate_lead', form_id: 'open_house' });
assert.equal(fresh.win.fuegoConsent.save(true), true);
fresh.win.fuegoConsent.start('GTM-5MHP987L');
assert.equal(fresh.scripts.length, 1);
assert.equal(fresh.win.fuegoConsent.allowed(), true);
assert.equal(fresh.win[optOut], false);
assert.equal(fresh.win.dataLayer.some(entry => entry.event === 'generate_lead'), false, 'no pre-consent replay');
const consentUpdates = fresh.win.dataLayer.filter(entry => entry[0] === 'consent');
const granted = consentUpdates.at(-1)[2];
assert.equal(granted.analytics_storage, 'granted');
for (const key of ['ad_storage', 'ad_user_data', 'ad_personalization', 'personalization_storage']) assert.equal(granted[key], 'denied');
const settings = fresh.win.dataLayer.find(entry => entry[0] === 'set')[1];
assert.equal(settings.cookie_expires, 60 * 86400);
assert.equal(settings.cookie_update, false);
const commandCount = fresh.win.dataLayer.length;
assert.equal(fresh.win.fuegoConsent.save(false), true);
assert.equal(fresh.win[optOut], true);
assert.equal(fresh.win.fuegoConsent.allowed(), false);
assert.equal(fresh.reloads, 1);
assert.equal(fresh.win.dataLayer.length, commandCount, 'withdrawal sends no denied ping');
assert.equal(fresh.scripts.length, 1, 'withdrawal cannot start a second script');
const withdrawnRecord = fresh.win.localStorage.getItem(config.key);
const withdrawnReload = browser({ [config.key]: withdrawnRecord });
withdrawnReload.win.fuegoConsent.start('GTM-5MHP987L');
assert.equal(withdrawnReload.scripts.length, 0, 'reload after withdrawal stays blocked');
assert.equal(withdrawnReload.win.fuegoConsent.save(true), true);
withdrawnReload.win.fuegoConsent.start('GTM-5MHP987L');
assert.equal(withdrawnReload.scripts.length, 1, 'new approval can start a fresh document');

const returning = browser({ [config.key]: choice(true) });
returning.win.fuegoConsent.start('GTM-5MHP987L');
assert.equal(returning.scripts.length, 1);
returning.win.localStorage.setItem(config.key, choice(false));
returning.win.dispatchEvent({ type: 'storage', key: config.key });
assert.equal(returning.reloads, 1, 'withdrawal in another tab stops this document');
assert.equal(returning.win[optOut], true);

const expired = browser({ [config.key]: choice(true) });
expired.win.fuegoConsent.start('GTM-5MHP987L');
expired.win.localStorage.setItem(config.key, choice(true, { expiresAt: now - 1 }));
for (const callback of [...expired.timers.values()]) callback();
assert.equal(expired.win[optOut], true);
assert.equal(expired.reloads, 1);

const failed = browser({ [config.key]: choice(true) });
failed.win.fuegoConsent.start('GTM-5MHP987L');
failed.win.localStorage.setItem = () => { throw new Error('quota'); };
assert.equal(failed.win.fuegoConsent.save(false), false);
assert.equal(failed.win[optOut], true);
assert.equal(failed.win.fuegoConsent.allowed(), false);
assert.equal(failed.reloads, 1);

const denied = browser();
denied.win.localStorage.setItem = () => { throw new Error('blocked'); };
assert.equal(denied.win.fuegoConsent.save(true), false);
denied.win.fuegoConsent.start('GTM-5MHP987L');
assert.equal(denied.scripts.length, 0);
assert.equal(denied.win[optOut], true);

const inaccessible = browser({ [config.key]: choice(true) });
inaccessible.win.fuegoConsent.start('GTM-5MHP987L');
for (const store of [inaccessible.win.localStorage, inaccessible.win.sessionStorage]) {
    store.getItem = store.setItem = store.removeItem = () => { throw new Error('inaccessible'); };
}
assert.equal(inaccessible.win.fuegoConsent.save(false), false);
assert.equal(inaccessible.win[optOut], true);
assert.equal(inaccessible.win.fuegoConsent.allowed(), false);
assert.equal(inaccessible.reloads, 0, 'do not reload an inaccessible stale approval');

const disabled = browser({ [config.key]: choice(true) });
disabled.win.fuegoConsent.start('GTM-5MHP987L', false);
assert.equal(disabled.scripts.length, 0);
console.log('consent bootstrap/runtime tests passed');
