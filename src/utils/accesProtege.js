
export function demanderConnexion(navigation, user) {
  if (user) {
    return true;
  }

  navigation.getParent()?.navigate('Authentification');

  return false;
}
