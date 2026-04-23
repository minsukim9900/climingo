const types = ['feat', 'fix', 'refactor', 'docs', 'style', 'test', 'ci'];
const typeCases = types.flatMap((type) => [
  type,
  type.toUpperCase(),
  `${type.charAt(0).toUpperCase()}${type.slice(1)}`,
]);

module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'subject-case': [0],
    'type-case': [0],
    'type-enum': [2, 'always', typeCases],
  },
};
