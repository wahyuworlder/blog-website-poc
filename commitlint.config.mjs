export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [
      2,
      'always',
      [
        'feat',
        'fix',
        'perf',
        'style',
        'chore',
        'build',
        'docs',
        'refactor',
        'revert',
        'test',
      ],
    ],
  },
}
