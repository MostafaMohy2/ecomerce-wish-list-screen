jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => undefined),
  removeItem: jest.fn(async () => undefined),
  clear: jest.fn(async () => undefined),
}));

jest.mock('react-native-snackbar', () => ({
  __esModule: true,
  Snackbar: {
    show: jest.fn(),
    dismiss: jest.fn(),
    LENGTH_SHORT: -1,
    LENGTH_LONG: 0,
    LENGTH_INDEFINITE: -2,
  },
}));

jest.mock('react-native-vector-icons/Ionicons', () => {
  const mockReact = require('react');
  const { Text } = require('react-native');
  const Icon = (props: { name: string; testID?: string }) =>
    mockReact.createElement(Text, { testID: props.testID }, props.name);
  return { __esModule: true, default: Icon };
});

jest.mock('react-native-safe-area-context', () => {
  const mockReact = require('react');
  const { View } = require('react-native');
  const insets = { top: 0, right: 0, bottom: 0, left: 0 };
  const frame = { x: 0, y: 0, width: 390, height: 844 };
  const SafeAreaInsetsContext = mockReact.createContext(insets);
  const SafeAreaFrameContext = mockReact.createContext(frame);
  return {
    SafeAreaInsetsContext,
    SafeAreaFrameContext,
    SafeAreaProvider: ({ children }: { children: React.ReactNode }) =>
      mockReact.createElement(View, null, children),
    SafeAreaView: ({
      children,
      style,
      testID,
    }: {
      children: React.ReactNode;
      style?: object;
      testID?: string;
    }) => mockReact.createElement(View, { style, testID }, children),
    useSafeAreaInsets: () => insets,
    useSafeAreaFrame: () => frame,
  };
});

jest.mock('@react-navigation/native', () => {
  const mockReact = require('react');
  const actual = jest.requireActual('@react-navigation/native');
  return {
    ...actual,
    useFocusEffect: (callback: () => void | (() => void)) => {
      mockReact.useEffect(() => callback(), [callback]);
    },
  };
});
