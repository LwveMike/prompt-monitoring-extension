# Prompt Monitoring Extension

Repository: https://github.com/LwveMike/prompt-monitoring-extension

## About:

Prompt Monitoring Extension is a browser extension that monitors the requests sent by the user to ChatGPT for emails and provides 3 ways in which you can handle the issues found:

- **Keep:** there will be done no changes related to that particular email address
- **Anonymize:** the email will be replaced with the value *[EMAIL_ADDRESS]*
- **Dismiss:** will put the email in a dismissed state for 24 hours, which means, that particular email will not be counted as a triggering factor for the Modal to open and won't appear in the *Issues* tab until expiry.

The Modal contains 3 tabs ( 2 from the assignment and 1 that I considered like a good addition ):

- **Issues:** current found issues ( non-dismissed )
- **History:** history of issues ( decision made by the user on the past issues )
- **Dismissed:** issues that are currently dismissed ( you can cancel dismissal here if you changed your mind )

## Features:

- Cross Browser compatibility:
>  Chrome with manifest v3
>  Firefox with manifest v2
- Extension supports guest chats and authenticated users chats ( the conversation endpoints are different for each )
- Extension supports multiple emails, case-sensitivity, and message part handling ( if ChatGPT decides the message should split in parts, the extension will work with the individual parts won't assume that there is only one part )
- Storage parsing and transformation ( if a user changes the values in extension storage, the extension will try to parse that and transform it to the correct format, otherwise it will use the default values )
- Dismissal of issues + Remove the Dismissal
- History
- Theming

## Images:

![Issues Tab](images/issues-tab.png "Issues Tab")
![History Tab](images/history-tab.png "History Tab")
![Dismissed Tab](images/dismissed-tab.png "Dismissed Tab")
![Logging](images/logging.png "Logging")

## Requirements:

- Node.js = ^24
- pnpm = ^10

### Node.js:

You can install a nodejs binary using your package manager or from the official site. Make sure the version is **^24**.

If using a nodejs version manager, you can run this in the repository root:

```sh
fnm use
```

OR

```sh
nvm use
```

OR

Just install version **24** of nodejs with that.

### pnpm:

You can let `corepack` install the correct `pnpm` version:

```sh
corepack enable
```

OR

You can install `pnpm` using `npm`:

```sh
npm install -g pnpm@10
```

## Build:

Supported browsers:
- chrome
- firefox

*Make sure you have installed the modules with `pnpm i --frozen-lockfile`*

For every supported browser:
```sh
pnpm run build
```

For specific browser:
```sh
pnpm run build:chrome
```

If you want the output to be zipped, you can use replace `build` with `zip` from the previous example:

For every supported browser:
```sh
pnpm run zip
```

For specific browser:
```sh
pnpm run zip:chrome
```

## Installation:

After you've zipped the extension for your desired browser:

1. Open for example firefox.
2. Go to url: `about:addons`.
3. Click the *Tools for all add-ons* button.
4. Click *Deubg Add-ons*.
5. On the new page, click *Load Temporary Add-on*.
6. Select your zip from the `.output` from the project.

## Testing:

Even though there are just a few tests, you can run them using:

```sh
pnpm run test
```
