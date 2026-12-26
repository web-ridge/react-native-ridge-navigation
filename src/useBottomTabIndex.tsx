import * as React from 'react';
import type { StateNavigator } from 'navigation';
import {
  type BottomTabType,
  getScreenKey,
  type RootChildBottomTabs,
} from './navigationUtils';
import { isLinkIntoTab } from './navigation/tabLinkTrail';
import useCurrentRoot from './useCurrentRoot';
import BottomTabIndexContext, {
  BottomTabActionsContext,
} from './contexts/BottomTabIndexContext';

export function useBottomTabActions() {
  const { currentRoot } = useCurrentRoot();
  const { getBottomTabIndex, openInOtherTab, setBottomTabIndex } =
    React.useContext(BottomTabActionsContext);

  const switchToTab = React.useCallback(
    async <T extends BottomTabType>(tab: T) => {
      setBottomTabIndex(
        (currentRoot as RootChildBottomTabs).children.findIndex(
          (child) => child.path === tab.path
        )
      );
    },
    [currentRoot, setBottomTabIndex]
  );
  const getCurrentTab = React.useCallback(() => {
    if (currentRoot?.type !== 'bottomTabs') {
      return undefined;
    }
    const index = getBottomTabIndex();
    return index === undefined ? undefined : currentRoot.children[index];
  }, [currentRoot, getBottomTabIndex]);

  return { getCurrentTab, openInOtherTab, switchToTab };
}

/**
 * Whether a navigator belongs to the tab the user is looking at. Tabs stay
 * mounted once visited, so listeners of a hidden tab must check this before
 * they act on something global such as the system back button.
 */
export function useIsInShownTab(navigator: StateNavigator) {
  const { currentRootKey } = useCurrentRoot();
  const { getCurrentTab } = useBottomTabActions();
  return React.useCallback(() => {
    const tab = getCurrentTab();
    const key = navigator.stateContext.state?.key;
    return (
      !tab ||
      !key ||
      isLinkIntoTab(`/${key}`, getScreenKey(currentRootKey!, tab))
    );
  }, [currentRootKey, getCurrentTab, navigator]);
}

export function useSwitchToBottomTab() {
  return useBottomTabActions().switchToTab;
}

export default function useBottomTabIndex() {
  const { currentRoot } = useCurrentRoot();
  const { bottomTabIndex, setBottomTabIndex } = React.useContext(
    BottomTabIndexContext
  );

  const switchToTab = React.useCallback(
    async <T extends BottomTabType>(tab: T) => {
      setBottomTabIndex(
        (currentRoot as RootChildBottomTabs).children.findIndex(
          (child) => child.path === tab.path
        )
      );
    },
    [currentRoot, setBottomTabIndex]
  );

  const hasBottomIndex =
    bottomTabIndex !== undefined && bottomTabIndex !== null;
  const currentTab =
    hasBottomIndex && currentRoot?.type === 'bottomTabs'
      ? currentRoot?.children?.[bottomTabIndex]
      : undefined;
  return {
    switchToTab,
    currentTab,
    // setBottomTabIndex,
    // bottomTabIndex,
  };
}
