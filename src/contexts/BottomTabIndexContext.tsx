import * as React from 'react';
import type { BaseScreen, BottomTabType } from '../navigationUtils';

const BottomTabIndexContext = React.createContext<{
  setBottomTabIndex: (index: number) => void;
  bottomTabIndex: number | undefined;
}>({ bottomTabIndex: undefined, setBottomTabIndex: () => {} });

export type TabStackOpener = (screen: BaseScreen, params: any) => void;

export type BottomTabActions = {
  getBottomTabIndex: () => number | undefined;
  setBottomTabIndex: (index: number) => void;
  /**
   * Native: every tab has a stack of its own, so a screen for another tab goes
   * on that tab's stack. False when `tab` is the current one, when it is not
   * mounted, and on web: then the caller navigates on its own stack.
   */
  openInOtherTab: (
    tab: BottomTabType,
    screen: BaseScreen,
    params: any
  ) => boolean;
  registerTabStack: (tabPath: string, open: TabStackOpener) => () => void;
};

export const BottomTabActionsContext = React.createContext<BottomTabActions>({
  getBottomTabIndex: () => undefined,
  setBottomTabIndex: () => {},
  openInOtherTab: () => false,
  registerTabStack: () => () => {},
});

export default BottomTabIndexContext;
