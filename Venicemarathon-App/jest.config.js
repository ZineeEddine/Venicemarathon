module.exports = {
  preset: 'jest-expo',
  testMatch: ['<rootDir>/test/**/*.test.js'],
  setupFilesAfterEnv: ['<rootDir>/test/setup.js'],
  clearMocks: true,
};
