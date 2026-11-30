/* post-stream.js: POST to a build route and read its server-sent events.
 * onEvent(event, data) returns a value to end the stream with it; `error` throws. */
import { parseEvents } from './left-side.js';

export async function postStream({ fetch, url, label, onEvent, body }) {   // body: sent as JSON when given
  const r = await fetch(url, body === undefined ? { method: 'POST' } : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok || !r.body) throw new Error(`${label}: status ${r.status}`);
  const rd = r.body.getReader(), dec = new TextDecoder();
  let buf = '';
  for (;;) {
    const { value, done } = await rd.read(); if (done) break;
    const out = parseEvents(buf + dec.decode(value, { stream: true })); buf = out.rest;
    for (const { event, data } of out.events) {
      if (event === 'error') throw new Error(`${label}: ${(data && (data.kind || data.error)) || 'error'}`);
      const result = onEvent(event, data);
      if (result !== undefined) return result;
    }
  }
  throw new Error(`${label}: stream ended without a result`);
}
