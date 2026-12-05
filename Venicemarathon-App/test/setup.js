jest.mock('expo-secure-store', () => ({
  setItemAsync: jest.fn(),
  getItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

jest.mock('expo-status-bar', () => ({
  StatusBar: () => null,
}));

jest.mock('@expo/vector-icons', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return {
    Ionicons: ({ name, ...props }) => React.createElement(Text, props, name),
  };
});

jest.mock('expo-location', () => ({
  Accuracy: {
    BestForNavigation: 6,
  },
  requestForegroundPermissionsAsync: jest.fn(),
  getLastKnownPositionAsync: jest.fn(),
  watchPositionAsync: jest.fn(),
}));

jest.mock('expo-keep-awake', () => ({
  activateKeepAwakeAsync: jest.fn(),
  deactivateKeepAwake: jest.fn(),
}));

jest.mock('expo-document-picker', () => ({
  getDocumentAsync: jest.fn(),
}), { virtual: true });

jest.mock('react-native-webview', () => {
  const React = require('react');
  const { View } = require('react-native');

  const injectJavaScript = jest.fn();

  const MockWebView = React.forwardRef((props, ref) => {
    React.useImperativeHandle(ref, () => ({
      injectJavaScript,
      postMessage: jest.fn(),
    }));
    return React.createElement(View, { testID: props.testID || 'webview', ...props });
  });

  MockWebView.mockInjectJavaScript = injectJavaScript;

  return {
    __esModule: true,
    default: MockWebView,
    WebView: MockWebView,
  };
});
