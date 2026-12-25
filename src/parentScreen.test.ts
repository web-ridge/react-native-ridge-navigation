import { StateNavigator } from 'navigation';
import { findParentScreen } from './parentScreen';

function openedAt(url: string) {
  const screen = {};
  const navigator = new StateNavigator([
    { key: '/app', route: '/app' },
    { key: '/app/customer', route: '/app/customer', screen },
    {
      key: '/app/customer/customer/:id',
      route: '/app/customer/customer/{id}',
      screen,
    },
    {
      key: '/app/customer/customer/:id/edit/:section',
      route: '/app/customer/customer/{id}/edit/{section}',
      screen,
    },
  ] as any);
  navigator.navigateLink(url);
  return navigator;
}

describe('findParentScreen', () => {
  it('skips paths no screen lives at and keeps only the params it needs', () => {
    expect(
      findParentScreen(openedAt('/app/customer/customer/7/edit/address'))
    ).toEqual({ key: '/app/customer/customer/:id', params: { id: '7' } });
  });

  it('goes from a detail to the first screen of its tab', () => {
    expect(findParentScreen(openedAt('/app/customer/customer/7'))).toEqual({
      key: '/app/customer',
      params: {},
    });
  });

  it('ends at the first screen of a tab', () => {
    expect(findParentScreen(openedAt('/app/customer'))).toBeNull();
  });
});
