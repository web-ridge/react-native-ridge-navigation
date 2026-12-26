import { deepLinkPath } from '../url';
import { isLinkIntoTab, tabLinkTrail, tabPushTrail } from './tabLinkTrail';

jest.mock('expo-linking', () => ({
  getInitialURL: () => Promise.resolve(null),
}));

const at = (key: string, data = {}) => ({ state: { key }, data });

describe('deepLinkPath', () => {
  it.each([
    ['half5://app/more/item/1?tab=a', '/app/more/item/1?tab=a'],
    ['/app/more', '/app/more'],
    ['exp+half5://localhost/expo-development-client/?url=x', null],
    [null, null],
  ])('reads %s as %s', (url, path) => {
    expect(deepLinkPath(url)).toBe(path);
  });
});

describe('isLinkIntoTab', () => {
  it.each([
    ['/app/more', true],
    ['/app/more?crumb=1', true],
    ['/app/more/item/1', true],
    ['/app/more-news', false],
    ['/app/today', false],
  ])('%s: %s', (url, expected) => {
    expect(isLinkIntoTab(url, 'app/more')).toBe(expected);
  });
});

describe('tabLinkTrail', () => {
  it('opens the one screen a link from outside names', () => {
    expect(
      tabLinkTrail(
        () => ({ ...at('app/more/item/:id', { id: '1' }), crumbs: [] }),
        'app/more'
      )
    ).toEqual([{ key: 'app/more/item/:id', data: { id: '1' } }]);
  });

  it('keeps the screens in between and never stacks the tab on itself', () => {
    expect(
      tabLinkTrail(
        () => ({
          ...at('app/more/b'),
          crumbs: [at('app/more'), at('app/more/a')],
        }),
        'app/more'
      ).map(({ key }) => key)
    ).toEqual(['app/more/a', 'app/more/b']);
  });

  it('is empty for the tab itself', () => {
    expect(
      tabLinkTrail(() => ({ ...at('app/more'), crumbs: [] }), 'app/more')
    ).toEqual([]);
  });

  it('falls back to the tab for a screen this version does not have', () => {
    const unknown = () => {
      throw new Error('The Url is invalid');
    };
    expect(tabLinkTrail(unknown, 'app/more')).toEqual([]);
  });
});

describe('tabPushTrail', () => {
  const tab = { key: 'app/more', data: {} };
  const item = { key: 'app/more/item/:id', data: { id: '1' } };

  it.each([
    ['on top of the tab', [tab], [tab, item]],
    [
      'on top of a screen that was open there',
      [tab, { key: 'app/more/form', data: {} }],
      [tab, { key: 'app/more/form', data: {} }, item],
    ],
    ['once when it is already open', [tab, item], [tab, item]],
  ])('puts a screen %s', (_, stack, expected) => {
    expect(tabPushTrail(stack, 'app/more', item.key, { id: '1' })).toEqual(
      expected
    );
  });

  it("returns to the start for the tab's own screen", () => {
    expect(
      tabPushTrail([tab, item], 'app/more', 'app/more', { tab: 'a' })
    ).toEqual([{ key: 'app/more', data: { tab: 'a' } }]);
  });
});
