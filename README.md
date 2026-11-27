# usage-band

usage-band is a mod for Claude Code. It shows your Claude usage in one line above the prompt.

The line shows in Claude Code in a terminal and in the Code tab of the Claude desktop app. It does not show in the Chat tab of the desktop app or on claude.ai.

![usage-band shows 5h, Week and Context usage above the Claude Code prompt](assets/screenshot.webp)

- `5h` is the 5-hour usage limit. The time after the percent is the time until the limit resets.
- `Week` is the weekly usage limit. The time after the percent is the time until the limit resets.
- `Context` is the context that the session uses, out of the full context window of the model.

The percent is green below 70%, yellow from 70%, and red from 90%.

## Requirements

- Claude Code. The `claude` command must be available in a terminal. You need it to install usage-band, also if you use only the Code tab of the Claude desktop app. To get it, see [Claude Code setup](https://code.claude.com/docs/en/setup).
- A Claude Pro or Max plan, for the `5h` and `Week` values. Without a plan, usage-band shows only `Context`.

## Install

1. Open a terminal.
2. Start Claude Code with the `claude` command.
3. Type this command at the prompt:

   ```
   /plugin install usage-band --marketplace rilwis/usage-band
   ```

4. When Claude Code asks to add the marketplace, type `y`.
5. Select the user scope. Then push Enter.

usage-band now runs in all your Claude Code sessions. This includes the Code tab of the Claude desktop app.

Note: The Code tab of the desktop app does not accept the `/plugin` command. Install usage-band from a terminal one time. After that, the line shows in the Code tab.

You can also install from a shell:

```bash
claude plugin marketplace add rilwis/usage-band
claude plugin install usage-band@usage-band --scope user
```

## Use

- The line shows after the first reply of Claude in a session.
- To hide the line, click `✕`.
- To show the line again, type `/usage-band` at the prompt.
- To hide the line with the keyboard, type `/usage-band` again.

usage-band keeps your choice for all sessions.

## Update

1. Type this command in a shell:

   ```bash
   claude plugin update usage-band@usage-band
   ```

2. In an open session, type `/reload-plugins`.

## Remove

Type this command in a shell:

```bash
claude plugin uninstall usage-band@usage-band
```

## License

MIT. See [LICENSE](LICENSE).
