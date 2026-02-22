/* eslint-disable @typescript-eslint/no-require-imports */
jest.mock('expo-router', () => {
  const React = require('react');
  const { View, Text, Pressable } = require('react-native');
  const mockRouter = {
    push: jest.fn(),
    back: jest.fn(),
    replace: jest.fn(),
    navigate: jest.fn(),
  };

  const TabsComponent = ({ children }: { children: React.ReactNode }) =>
    React.createElement(View, { testID: 'tabs' }, children);
  TabsComponent.Screen = ({ name, options }: { name: string; options?: Record<string, unknown> }) =>
    React.createElement(View, { testID: `tab-screen-${name}`, 'data-title': options?.title });

  const StackComponent = ({ children }: { children: React.ReactNode }) =>
    React.createElement(View, null, children);
  StackComponent.Screen = ({ name }: { name: string }) =>
    React.createElement(View, { testID: `stack-screen-${name}` });

  const useRouter = jest.fn(() => mockRouter);
  const useLocalSearchParams = jest.fn(() => ({}));
  const useSegments = jest.fn(() => []);
  const usePathname = jest.fn(() => '/');

  return {
    useRouter,
    useLocalSearchParams,
    useSegments,
    usePathname,
    Link: ({ children, ...props }: { children: React.ReactNode; href: string }) =>
      React.createElement(Pressable, props, children),
    Tabs: TabsComponent,
    Stack: StackComponent,
    Slot: () => React.createElement(View, { testID: 'slot' }),
    Redirect: ({ href }: { href: string }) =>
      React.createElement(Text, null, `Redirect to ${href}`),
    __mockRouter: mockRouter,
  };
});

jest.mock('expo-font', () => ({
  useFonts: () => [true],
  isLoaded: () => true,
}));

jest.mock('expo-splash-screen', () => ({
  preventAutoHideAsync: jest.fn(),
  hideAsync: jest.fn(),
}));

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn().mockResolvedValue(null),
    setItem: jest.fn().mockResolvedValue(undefined),
    removeItem: jest.fn().mockResolvedValue(undefined),
    multiRemove: jest.fn().mockResolvedValue(undefined),
    multiGet: jest.fn().mockResolvedValue([]),
    multiSet: jest.fn().mockResolvedValue(undefined),
  },
}));

jest.mock('expo-speech', () => ({
  speak: jest.fn(),
  stop: jest.fn(),
}));

jest.mock('expo-av', () => ({
  Audio: {
    setAudioModeAsync: jest.fn().mockResolvedValue(undefined),
  },
}));

jest.mock('react-native-svg', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: (props: Record<string, unknown>) => React.createElement(View, props),
    Svg: (props: Record<string, unknown>) => React.createElement(View, props),
    Path: (props: Record<string, unknown>) => React.createElement(View, props),
  };
});
