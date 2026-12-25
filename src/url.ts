import * as Linking from 'expo-linking';

export let initialUrl: string | null = null;
Linking.getInitialURL().then((url) => {
  if (isExpoUrl(url)) {
    initialUrl = null;
  } else {
    initialUrl = url;
  }
});

export function isExpoUrl(url: string | null): boolean {
  if (!url) {
    return false;
  }
  return url.includes('/expo-development-client/');
}

/** The path a link from outside the app points at: `half5://app/x` → `/app/x`. */
export function deepLinkPath(url: string | null | undefined) {
  if (!url || isExpoUrl(url)) {
    return null;
  }
  const path = url.includes('://')
    ? url.split('://').slice(1).join('://')
    : url;
  return path.startsWith('/') ? path : `/${path}`;
}
