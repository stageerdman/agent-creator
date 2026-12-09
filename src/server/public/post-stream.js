/* post-stream.js: POST to a build route and read its server-sent events.
 * onEvent(event, data) returns a value to end the stream with it; `error` throws, with the event's data as err.data.
 * signal: an AbortSignal, to stop it. */
import { parseEvents } from './left-side.js';

export async function postStream({ fetch, url, label, onEvent, body, signal }) {   // body: sent as JSON when given
  const o = body === undefined ? { method: 'POST' } : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) };
  if (signal) o.signal = signal;
  const r = await fetch(url, o);
  if (!r.ok || !r.body) { const e = new Error(`${label}: status ${r.status}`); e.status = r.status; throw e; }   // the server answered: not a drop
  const rd = r.body.getReader(), dec = new TextDecoder();
  let buf = '';
  for (;;) {
    const { value, done } = await rd.read(); if (done) break;
    const out = parseEvents(buf + dec.decode(value, { stream: true })); buf = out.rest;
    for (const { event, data } of out.events) {
      if (event === 'error') { const e = new Error(`${label}: ${(data && (data.kind || data.error)) || 'error'}`); e.data = data; throw e; }
      const result = onEvent(event, data);
      if (result !== undefined) return result;
    }
  }
  throw new Error(`${label}: stream ended without a result`);
}
