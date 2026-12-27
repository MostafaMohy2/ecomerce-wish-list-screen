module.exports = {
  preset: '@react-native/jest-preset',
  setupFilesAfterEnv: ['<rootDir>/__tests__/setup.ts'],
  transformIgnorePatterns: [
    'node_modules/(?!(react-native|@react-native|@react-navigation|react-native-safe-area-context|react-native-screens|react-native-vector-icons|react-native-snackbar|@react-native-async-storage/async-storage|react-redux|@reduxjs/toolkit|immer|redux|redux-thunk|reselect)/)',
  ],
  testMatch: ['**/__tests__/**/*.test.(ts|tsx)'],
};
