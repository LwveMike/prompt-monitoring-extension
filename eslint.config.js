import antfu from '@antfu/eslint-config'

export default antfu({
  react: true,
  rules: {
    '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
  },
})
