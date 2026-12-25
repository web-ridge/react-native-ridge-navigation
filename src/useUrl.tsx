import { useURL } from 'expo-linking';
import { deepLinkPath, initialUrl } from './url';

export default function useUrl() {
  const url = useURL();
  return deepLinkPath(url || initialUrl);
}
