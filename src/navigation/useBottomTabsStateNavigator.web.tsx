import * as React from 'react';
import { NavigationContext } from 'navigation-react';
import { StateNavigator } from 'navigation';
import { type BottomTabType, getScreenKey } from '../navigationUtils';

export function useBottomTabsStateNavigator(
  rootKey: string,
  tab: BottomTabType
) {
  const { stateNavigator } = React.useContext(NavigationContext);
  return React.useMemo(
    () => {
      const navigator = new StateNavigator(stateNavigator);
      navigator.historyManager.disabled = true;
      navigator.historyManager.stop();
      navigator.start(getScreenKey(rootKey, tab));
      return navigator;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
}
