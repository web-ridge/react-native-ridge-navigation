type Step = { key: string; data?: any };

type ParsedLink = {
  state: { key: string };
  data?: any;
  crumbs: { state: { key: string }; data?: any }[];
};

export function isLinkIntoTab(url: string, tabKey: string) {
  const path = url.split('?')[0]!;
  return path === `/${tabKey}` || path.startsWith(`/${tabKey}/`);
}

function parsed(parseLink: () => ParsedLink) {
  try {
    return parseLink();
  } catch {
    return null;
  }
}

/**
 * The screens a link puts on a tab's stack, below them always the tab itself.
 * A link from outside the app names one screen and carries no crumbs, and may
 * name one this version does not have: then the tab is as close as it gets.
 */
export function tabLinkTrail(
  parseLink: () => ParsedLink,
  tabKey: string
): Step[] {
  const link = parsed(parseLink);
  if (!link) return [];
  const { crumbs, data, state } = link;
  const steps = [
    ...crumbs.map((crumb) => ({ key: crumb.state.key, data: crumb.data })),
    { key: state.key, data },
  ];
  return steps.filter(({ key }) => key !== tabKey);
}
