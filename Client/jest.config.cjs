module.exports = {
  testEnvironment: 'jsdom',
  testMatch: ['<rootDir>/tests/unit/**/*.test.[jt]s?(x)'],
  setupFilesAfterEnv: ['<rootDir>/tests/setup.ts'],
  transform: { '^.+\\.[jt]sx?$': 'babel-jest' },
  moduleNameMapper: { '\\.module\\.css$': '<rootDir>/tests/styleMock.cjs', '\\.css$': '<rootDir>/tests/styleMock.cjs' },
  collectCoverageFrom: ['src/sections/**/components/*.tsx', 'src/sections/LeadDashboard/*.tsx', 'src/shared/components/*.tsx', '!**/*.types.ts'],
  clearMocks: true,
  testTimeout: 20000,
};
