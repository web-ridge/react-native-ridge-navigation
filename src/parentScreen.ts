import type { StateNavigator } from 'navigation';

type ParentScreen = { key: string; params: Record<string, unknown> };

/**
 * The nearest screen whose path is the start of the current one:
 * `/app/customer/customer/:id/edit` lies below `/app/customer/customer/:id`.
 * A screen that was opened by its URL has no history, so this is where "back"
 * leads.
 */
export function findParentScreen(
  stateNavigator: StateNavigator
): ParentScreen | null {
  const { state, data } = stateNavigator.stateContext;
  let key: string = state?.key ?? '';
  for (;;) {
    const end = key.lastIndexOf('/');
    if (end <= 0) {
      return null;
    }
    key = key.slice(0, end);
    const parent = stateNavigator.states[key] as
      | { screen?: unknown }
      | undefined;
    if (parent?.screen) {
      const names = [...key.matchAll(/:([^/]+)/g)].map((match) => match[1]!);
      const params = Object.fromEntries(
        names.map((name) => [name, data?.[name]])
      );
      return { key, params };
    }
  }
}
