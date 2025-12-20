import antfu from '@antfu/eslint-config'

export default antfu({
  react: true,
  rules: {
    '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
    'ts/member-ordering': 'error',
    'unused-imports/no-unused-vars': [
      'error',
      {
        vars: 'all',
        varsIgnorePattern: '^_',
        args: 'after-used',
        argsIgnorePattern: '^_',
        ignoreRestSiblings: true,
        caughtErrorsIgnorePattern: '^_',
      },
    ],
  },
})
