import BottomTabIndexContext, {
  BottomTabActionsContext,
  type BottomTabActions,
  type TabStackOpener,
} from './BottomTabIndexContext';
import useCurrentRoot from '../useCurrentRoot';
import useDeepLinkingBottomTabsIndex from '../useDeepLinkingBottomTabsIndex';
import useLatest from '../useLatest';
import * as React from 'react';

export default function BottomTabIndexProvider({
  children,
}: {
  children: any;
}) {
  const value = useDeepLinkingBottomTabsIndex();
  const { setBottomTabIndex } = value;
  const { currentRoot } = useCurrentRoot();
  const root = useLatest(currentRoot);
  const bottomTabIndex = React.useRef(value.bottomTabIndex);
  bottomTabIndex.current = value.bottomTabIndex;
  const tabStacks = React.useRef(new Map<string, TabStackOpener>());
  const actions = React.useMemo<BottomTabActions>(
    () => ({
      getBottomTabIndex: () => bottomTabIndex.current,
      setBottomTabIndex,
      openInOtherTab: (tab, screen, params) => {
        const open = tabStacks.current.get(tab.path);
        if (!open || root.current?.type !== 'bottomTabs') {
          return false;
        }
        const index = root.current.children.findIndex(
          ({ path }) => path === tab.path
        );
        if (index === -1 || index === bottomTabIndex.current) {
          return false;
        }
        setBottomTabIndex(index);
        open(screen, params);
        return true;
      },
      registerTabStack: (tabPath, open) => {
        tabStacks.current.set(tabPath, open);
        return () => {
          if (tabStacks.current.get(tabPath) === open) {
            tabStacks.current.delete(tabPath);
          }
        };
      },
    }),
    [root, setBottomTabIndex]
  );

  return (
    <BottomTabActionsContext.Provider value={actions}>
      <BottomTabIndexContext.Provider value={value}>
        {children}
      </BottomTabIndexContext.Provider>
    </BottomTabActionsContext.Provider>
  );
}
