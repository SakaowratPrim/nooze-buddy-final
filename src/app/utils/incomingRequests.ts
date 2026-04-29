export interface IncomingRequest {
  id: string;
  fromUsername: string;
  fromAvatar?: string;
  message: string;
  timestamp: string;
  status: 'pending' | 'accepted' | 'declined';
}

const STORAGE_KEY = 'nooze_incoming_requests';

export function getIncomingRequests(): IncomingRequest[] {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return [];
  return JSON.parse(stored);
}

function saveIncomingRequests(requests: IncomingRequest[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
}

export function addIncomingRequest(fromUsername: string, message: string = "Wants to wake up with you"): IncomingRequest {
  const requests = getIncomingRequests();

  const newRequest: IncomingRequest = {
    id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    fromUsername,
    message,
    timestamp: new Date().toISOString(),
    status: 'pending',
  };

  requests.push(newRequest);
  saveIncomingRequests(requests);
  return newRequest;
}

export function acceptIncomingRequest(id: string): IncomingRequest | null {
  const requests = getIncomingRequests();
  const request = requests.find(r => r.id === id);

  if (!request) return null;

  request.status = 'accepted';

  // Remove from list immediately
  const filteredRequests = requests.filter(r => r.id !== id);
  saveIncomingRequests(filteredRequests);

  return request;
}

export function declineIncomingRequest(id: string): boolean {
  const requests = getIncomingRequests();
  const filteredRequests = requests.filter(r => r.id !== id);

  if (filteredRequests.length === requests.length) {
    return false; // Request not found
  }

  saveIncomingRequests(filteredRequests);
  return true;
}

export function getTimeAgo(timestamp: string): string {
  const now = new Date().getTime();
  const then = new Date(timestamp).getTime();
  const diffMs = now - then;
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? 's' : ''} ago`;

  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;

  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
}

// For demo: simulate receiving a request
export function simulateIncomingRequest(username: string, delayMs: number = 0): IncomingRequest {
  const request = addIncomingRequest(username);

  if (delayMs > 0) {
    setTimeout(() => {
      // Dispatch event for notification
      window.dispatchEvent(new CustomEvent('new-incoming-request', {
        detail: { username, requestId: request.id }
      }));
    }, delayMs);
  } else {
    // Dispatch immediately
    window.dispatchEvent(new CustomEvent('new-incoming-request', {
      detail: { username, requestId: request.id }
    }));
  }

  return request;
}
