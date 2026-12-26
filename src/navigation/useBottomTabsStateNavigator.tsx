import * as React from 'react';
import { NavigationContext } from 'navigation-react';
import { StateNavigator } from 'navigation';
import { isLinkIntoTab, tabLinkTrail, tabPushTrail } from './tabLinkTrail';
import type { Step } from './tabLinkTrail';
import RidgeNavigationContext from '../contexts/RidgeNavigationContext';
import { BottomTabActionsContext } from '../contexts/BottomTabIndexContext';
import {
  type BaseScreen,
  type BottomTabType,
  getScreenKey,
} from '../navigationUtils';

// The native bar has to switch tabs before the tab's stack changes.
const tabSwitchMs = 50;

function openStack({ stateContext }: StateNavigator): Step[] {
  const { crumbs, data, state } = stateContext;
  return [
    ...crumbs.map((crumb) => ({ key: crumb.state.key, data: crumb.data })),
    { key: state.key, data },
  ];
}

function trailUrl(navigator: StateNavigator, trail: Step[]) {
  return trail.reduce(
    (link, { key, data }) => link.navigate(key, data),
    navigator.fluent(false)
  ).url;
}

export function useBottomTabsStateNavigator(
  rootKey: string,
  tab: BottomTabType
) {
  const startKey = getScreenKey(rootKey, tab);
  const { goToUrl } = React.useContext(RidgeNavigationContext);
  const { registerTabStack } = React.useContext(BottomTabActionsContext);
  const { stateNavigator } = React.useContext(NavigationContext);

  const navigator = React.useRef(
    (function () {
      const n = new StateNavigator(stateNavigator);
      n.historyManager.disabled = true;
      n.historyManager.stop();
      n.start(startKey);
      return n;
    })()
  );
  React.useEffect(() => {
    if (!goToUrl || !isLinkIntoTab(goToUrl, startKey)) return undefined;

    const steps = tabLinkTrail(
      () => navigator.current.parseLink(goToUrl),
      startKey
    );
    const alreadyThere =
      steps.length === 0 &&
      navigator.current.stateContext.state?.key === startKey;
    if (alreadyThere) return undefined;

    const url = trailUrl(navigator.current, [{ key: startKey }, ...steps]);
    const timerId = setTimeout(() => {
      navigator.current.navigateLink(url);
    }, tabSwitchMs);
    return () => clearTimeout(timerId);
  }, [goToUrl, startKey]);

  React.useEffect(() => {
    let timerId: ReturnType<typeof setTimeout> | undefined;
    const unregister = registerTabStack(
      tab.path,
      (screen: BaseScreen, params: any) => {
        const url = trailUrl(
          navigator.current,
          tabPushTrail(
            openStack(navigator.current),
            startKey,
            getScreenKey(rootKey, tab, screen.path),
            params
          )
        );
        clearTimeout(timerId);
        timerId = setTimeout(() => {
          navigator.current.navigateLink(url);
        }, tabSwitchMs);
      }
    );
    return () => {
      clearTimeout(timerId);
      unregister();
    };
  }, [registerTabStack, rootKey, startKey, tab]);

  return navigator.current;
}
