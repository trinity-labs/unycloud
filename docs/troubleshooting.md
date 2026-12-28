# Troubleshooting

## Session Timeout

By default, user sessions expire after **2 hours**. If you're uploading large files over slower connections, you may need to increase this timeout to prevent sessions from expiring mid-upload. You can configure the session timeout using the `tokenExpirationTime` setting.

You can either set this option during runtime by using the flag `--tokenExpirationTime`, the environment variable `FB_TOKEN_EXPIRATION_TIME`, or in your configuration file. If you want to persist this to the configuration, please use [`filebrowser config set`](cli/filebrowser-config-set.md).

Valid duration formats include `"2h"`, `"30m"`, `"24h"`, or combinations like `"2h30m"`.

## Chrome offers saved accounts only in Password

**Symptom.** You can click or tap Username and type, but Chrome shows the
account list only when you select Password. Choosing an account there still
fills both fields. That is also the workaround if this happens again.
There is no need to change your password for this symptom.

**Resolved on 28 December 2026.** After
[v0.46.2](https://github.com/trinity-labs/unycloud/releases/tag/v0.46.2)
went live, the reporter confirmed that Username suggestions worked again.
The original report covered desktop and Android. The confirmation did
not specify which devices were retested.

### What regressed

| Date | Change or observation | Result |
| --- | --- | --- |
| 7 Nov 2026 | Removed the form's `id` and `name` in `9adacea7`. | The reporter confirmed Username suggestions, then reported a recurrence. |
| 14 Nov | v0.30.1 (`f7b342a8`) changed the input name from `username` to `unycloud_username`. | The reporter confirmed the menu returned. By 18 Nov, Chrome had again classified Username as a cardholder's first name. |
| 18 Nov | v0.44.2 (`df73ef54`) changed the input name to `unycloud_login_identifier`. | Focus and typing passed. On 17 Dec the reporter still had no Username suggestions. |
| 28 Dec | Reproduced on v0.46.1 (`b3fd0a5c`). | The login template and its structure test were unchanged since v0.44.2. Both structure tests passed during the failure. |
| 28 Dec | [v0.46.2 login change](https://github.com/trinity-labs/unycloud/commit/02e705598e2f9a472f92bb791a6f3d42babc88ab) | Changing only the username input's `name` in a controlled comparison restored account selection. The deployed page reproduced that result. |

### What Chrome recognized

Chrome for Testing 161.0.8219.4 on Linux found the same two saved test
accounts in both cases. We opened Username first on the same site.

| Observation | v0.46.1 | v0.46.2 |
| --- | --- | --- |
| Username input name | `unycloud_login_identifier` | `unycloud_signin_username` |
| Chrome server prediction | `CREDIT_CARD_NAME_FIRST` | `NO_SERVER_DATA` |
| Username identified by the password manager | None (renderer ID 0) | Visible input (renderer ID 4 in this run) |
| First click on Username | Cursor only | Two saved accounts offered |
| Selecting another account from Username | Unavailable | Both fields filled |

The earlier prediction meant Chrome treated Username as a cardholder's
first name and excluded it from password suggestions. With no prediction
for the new name, Chrome recognized the visible username input. We do not
know why Chrome supplied the earlier prediction or whether it will recur.
Both runs logged `HTML_TYPE_EMAIL` while the page used `type="text"` and
`autocomplete="username"`. That log entry alone cannot distinguish the cases.

[Login.vue](../frontend/src/views/Login.vue) still sends the two values to
[the login function](../frontend/src/utils/auth.ts), which posts `username`,
`password` and `recaptcha` to `/api/login`. The input name does not change
the account or the message sent to the server.

### How to check for a recurrence

1. Use a separate browser profile with two test accounts saved for the
   exact site under test. Reload the sign-in page and wait for it to finish
   loading. Click or tap **Username before Password**.
2. Check focus and the saved-account menu separately. If a value is already
   present, choose the other account. Verify that **both** values change.
   Record the Password-first result on a fresh page for comparison.
3. On an isolated instance, sign in with the selected test account, sign out
   and repeat. Test again after a reload. Record browser version, device,
   theme and results separately for desktop, Android and the installed app
   where used.
4. If the menu is missing, open `chrome://autofill-internals` and
   `chrome://password-manager-internals` in desktop Chrome before reloading.
   Compare the field and form signatures, server prediction, matched account
   count and username element ID for that load. Keep only the relevant
   redacted observations. Never share raw logs, credentials or private URLs.

On the public page we checked the menu and selection without submitting
credentials. On an isolated v0.46.2 instance, sign-in succeeded on initial
load, after logout and after reload. The automated [template test](../scripts/login-form.test.mjs)
and [browser test](../scripts/login-form.browser-test.cjs) cover markup,
focus, typing and pointer interaction. These automated checks use no saved accounts and cannot
verify the menu. A 390-pixel viewport cannot verify Android's
password manager.
