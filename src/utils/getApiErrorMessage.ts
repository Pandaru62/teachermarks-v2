import axios from 'axios';

function messageFrom(data: unknown) {
  if (!data || typeof data !== 'object' || !('message' in data)) return;
  const messages = Array.isArray(data.message) ? data.message : [data.message];
  return messages.filter((m): m is string => typeof m === 'string' && !!m.trim()).join(' ');
}

export function apiMessage(
  error: unknown,
  fallback = 'La demande n’a pas abouti. Réessayez dans quelques instants.',
  body?: unknown
): string {
  if (!axios.isAxiosError(error)) return fallback;
  if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT')
    return 'Le serveur met trop de temps à répondre. Réessayez dans quelques instants.';
  if (!error.response) return 'Serveur inaccessible. Vérifiez votre connexion Internet.';
  const { status, data } = error.response;
  if (status >= 500)
    return 'Le service est temporairement indisponible. Réessayez dans quelques minutes.';
  if (status === 401)
    return error.config?.url?.includes('signin')
      ? 'Identifiant ou mot de passe incorrect.'
      : 'Votre session a expiré. Reconnectez-vous.';
  if (status === 403) return 'Votre compte ne permet pas cette action.';
  if (status === 404) return 'Cet élément est introuvable. Il a peut-être été supprimé.';
  if (status === 429) return 'Trop de demandes rapprochées. Patientez avant de réessayer.';
  if ([400, 409, 422].includes(status))
    return messageFrom(body ?? data) || 'Vérifiez les informations saisies avant de réessayer.';
  return fallback;
}

export async function getApiErrorMessage(error: unknown, fallback?: string): Promise<string> {
  const data = axios.isAxiosError(error) ? error.response?.data : undefined;
  if (data instanceof Blob) {
    try {
      return apiMessage(error, fallback, JSON.parse(await data.text()));
    } catch {
      /* Réponse non JSON */
    }
  }
  return apiMessage(error, fallback);
}
