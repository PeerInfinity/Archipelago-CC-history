# address-fix1: the Console connects to the address that was typed

Landed on main as `6318824a18` (train 480). Branch `address-fix1`, tip `4335acc5b2`, change in `c4d92d7f0a`.
⚖ the maintainer 2026-12-19 (64806fbd-b963-4638-a7bb-df67297f62e5): do it. ⚖ the maintainer 2026-12-20
(77eb540a-93a8-4c43-a6a3-ab1e482a72f5): an address typed without `ws://` keeps trying only `wss`, like `localhost:38281`.

## What was wrong
Both faults are in `SocketManager.connect` of the vendored archipelago.js 2.1.0.
- A typed port 443 with `wss://`, or 80 with `ws://`, went to 38281: a `URL` object drops a scheme's own port, and the library took that for "no port typed".
- An IPv6 address in brackets got a second scheme, so the socket went to a host named `ws` or `wss`. This hit `[::1]:38281` too, because our client
  adds the scheme before the library sees the address.

## What was built
- `frontend/libs/archipelago.js/archipelago.js`: a typed port is read from the host part of the text; brackets are allowed. No port typed is still 38281.
  A `URL` object passed in by a caller behaves as before.
- `frontend/libs/archipelago.js/README.md` (new): this is the library's first local change; how to carry it to a new version. Upstream: issue #242 and
  PR #250 (open on 2026-12-20) cover the port; nothing found for IPv6.
- Tests: `apClient.address.test.js` (new); `roomPassword.test.js` (the password reaches IPv6, 443 and 80 rooms; a room on `host` and one on `host:443` do not
  get each other's password). `url-parameters.md`: two lines. `apClient.js`: one comment.

## What was proven
- Seven mutants, each red. CI green at the tip, read by the planner (the bundled `fast` batch included).
- A real connection in node 22 to a local MultiServer with a password, `ws://[::1]:<port>`: connected and logged in. The old code failed on the same address.
- Pages after the deploy (run 50664350284), without a browser: the served client files are byte-identical to the landed commit; run in node with a stand-in
  socket, they gave the branch's result for all 45 addresses tried. The served `dist/bundle.js` contains the change.

## What was NOT proven
- Ports 443 and 80: only at the WebSocket constructor. No real server on either port was tried.
- IPv6 in a browser: no browser has connected to a real IPv6 room. No public room of ours listens on IPv6 or 443.

## Still so
- `[::1]:38281` without `ws://` does not reach a room without TLS; `ws://[::1]:38281` does.
- Older faults left alone, on the planner's replan list:
  - the client puts `:38281` after a path (`wss://host/room`);
  - a password room typed with a path or a final `/` and no port never gets its password;
  - a space after the address is "Invalid URL";
  - upper-case `WS://` goes to `wss`;
  - a host name that starts with a non-ASCII letter goes to a host named `wss`.
