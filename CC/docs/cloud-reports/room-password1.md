# room-password1 — the app can join a room that has a password

Slice ROOM-PASSWORD-1 (Opus). Planners `concept-library-content-planning-17`, then `-18`.

⚖ the maintainer 2026-12-16 (44f09dae-d082-4be1-a331-389af0d5f582): the request.
⚖ the maintainer 2026-12-16 (fed5202d-0139-404a-99dd-c185e7f07e19): the design. The box appears only when needed; the
password is kept until the page closes and nothing is saved in the browser; the four texts. A password in a link is not
approved.
⚖ the maintainer 2026-12-16 (f83077f9-b558-4a21-ba02-e6f78d8b73b3): the Console comes to the front when the box can't be
seen; the name question is skipped only when just the password was missing or wrong at the same address; the "rules are
not loaded yet" notice ends on any refusal.

## 1. Base, head, landing

- **Branch:** `room-password1`, tip `f82f5cf7c1` (after a merge of main `790fc3bfd7`). 13 files, no gitlink.
- **Landed:** train 447, merge `d39feabbf7`, main `b308f24a413d1b819a7d08c217b47752e22f8668`.

## 2. What the server does (measured on a real MultiServer)

- `RoomInfo` carries `password: true/false` before any `Connect`.
- A missing and a wrong password give the same answer, `InvalidPassword`. Only the client knows whether it sent one.
- Several reasons come in random order. Passwords are compared exactly, so the client never trims.
- A room without a password accepts any.
- The server logs a refused `Connect` whole, with its password. `!options` prints the room's password to a logged-in
  player (read in `MultiServer.py`, not run).

## 3. What was built

- **`core/apClient.js`** keeps the password in memory with the exact address it was typed for. The app's own reconnect and
  a Connect after Disconnect use it. It is forgotten when the server refuses it, on another address, and when the page
  closes. It is given only on a socket whose URL is the one asked for, both sides compared through `new URL()`.
- **`core/messageHandler.js`** stops at `RoomInfo` when a password is needed and none is known: nothing is sent, and no
  rules are looked for. `InvalidPassword` among the reasons gives `Wrong password.`, or `This room needs a password.` if
  none was sent. New event `client:passwordRequest`, which never holds the password.
- **`ui/mainContentUI.js`, `ui/showPasswordBox.js`**: the box, Enter as Connect, the address filled in, the tab switch.
- **The notice rule:** it ends whenever a login is refused for good, and when the client stops to ask for a password. A
  refusal the client handles itself (the room's next game, the one retry after `InvalidGame`) does not end it.
  `_cancelServerBuild` is unchanged; `_publishRefusal` calls it.
- Docs: `mystery-multiworld.md`, `client.md`, `url-parameters.md`, the workflows README.

## 4. Why the box is not `type="password"`

With `type="password"` and `autocomplete="off"`, Chrome 157 asked "Save password?" after the login, with the server address
as the user name. The box is therefore a text box with `-webkit-text-security: disc`. A browser without that property gets
`type="password"`, so the text always shows as dots.

Measured in real Chrome on a virtual screen, fresh profile each time. A normal login page brought up the offer in every
control run. Our box: offer with `type="password"` (1 of 1), no offer with the CSS dots (2 of 2 on the final code).

**Worse than a real password box:** the text can be selected and copied, and a screen reader may read it aloud. Firefox and
Safari were not tried.

## 5. Gates

- `roomPassword.test.js`, 43 tests: the real client module, ApClient, handler and panel against a stand-in server.
- 23 mutants, all red. In the first round 4 of 20 stayed green: one showed a duplicate check, which was removed; for the
  other three the tests were sharpened.
- `test_json/e2e/passwordServer.spec.js` against a real MultiServer: asked, reload, wrong, right, a check arrives. It is a
  step of the `multiclient-adventure` job and takes 9 to 10 s.
- CI at the tip, all success: JavaScript Unit Tests 49936815561 (train tier skipped, as on any slice push), unittests
  49936815633, type check 49936815868, test-templates 49936854799 and 49945027141. Headroom: at most 53% of the budget.
- Unit test delta against 49914424944: +44 tests, 43 in the new file and 1 in `testServer.test.js`.

## 6. Known limits

- An IPv6 address such as `[::1]:38281` is opened at a wrong host by archipelago.js. It could not connect before either;
  the password is not sent there.
- Read in the archipelago.js source, not run: an address that names the default port (`wss://host:443`) opens on 38281.
  The client then sends no password there, so such a room would keep asking. On the planner's list.

## 7. Live check

Pages run 49961142585 (success, at the landed main). Real Chrome 157 on a virtual screen, fresh profile, one full pass, the
password typed key by key, on `https://peerinfinity.github.io/Archipelago-CC/?mode=mystery&autoConnect=true&server=ws://localhost:8138&playerName=Detective`
with a MultiServer of my own.

| Step | Status line | Box |
|---|---|---|
| Link opened | `This room needs a password.` | in front, focused, address filled in |
| Wrong password | `Wrong password.` | still there, empty |
| Right password | `Connected` | gone |

- The server's log shows one refused `Connect` with exactly the wrong text, then the login.
- Neither password was in localStorage, sessionStorage, IndexedDB, the cookies, the URL, the page text, the browser console
  (72 lines) or any HTTP request. Chrome made no offer to save it.
- **Chrome asks first when the server is on the player's own computer:** "peerinfinity.github.io wants to access other apps
  and services on this device". Until it is answered the status stays at `Connecting...` (read for 25 s). That is Chrome's rule
  for an https page and a local address, not part of this slice. For the pass above the permission was granted by the test,
  not clicked.
