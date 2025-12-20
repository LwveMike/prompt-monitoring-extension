# Prompt Monitoring Extension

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
