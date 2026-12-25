import * as React from 'react';
import { NavigationContext } from 'navigation-react';
import { StateNavigator } from 'navigation';
import { isLinkIntoTab, tabLinkTrail } from './tabLinkTrail';
import RidgeNavigationContext from '../contexts/RidgeNavigationContext';

export function useBottomTabsStateNavigator(startKey: string) {
  const { goToUrl } = React.useContext(RidgeNavigationContext);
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

    const { url } = steps.reduce(
      (trail, { key, data }) => trail.navigate(key, data),
      navigator.current.fluent(false).navigate(startKey)
    );
    // we need to wait till bottom tab is switched
    const timerId = setTimeout(() => {
      navigator.current.navigateLink(url);
    }, 50);
    return () => clearTimeout(timerId);
  }, [goToUrl, startKey]);

  return navigator.current;
}
