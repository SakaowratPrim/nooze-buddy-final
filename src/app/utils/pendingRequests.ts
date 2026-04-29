export interface PendingRequest {
  id: string;
  type: 'buddy' | 'chain';
  targetName: string; // buddy username or chain code
  timestamp: string;
  status: 'pending' | 'accepted' | 'rejected';
}

const STORAGE_KEY = 'nooze_pending_requests';

export function getPendingRequests(): PendingRequest[] {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return [];
  return JSON.parse(stored);
}

export function savePendingRequests(requests: PendingRequest[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
}

export function addPendingRequest(type: 'buddy' | 'chain', targetName: string): PendingRequest {
  const requests = getPendingRequests();

  const newRequest: PendingRequest = {
    id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    type,
    targetName,
    timestamp: new Date().toISOString(),
    status: 'pending',
  };

  requests.push(newRequest);
  savePendingRequests(requests);
  return newRequest;
}

export function cancelPendingRequest(id: string): boolean {
  const requests = getPendingRequests();
  const filteredRequests = requests.filter(r => r.id !== id);

  if (filteredRequests.length === requests.length) {
    return false; // Request not found
  }

  savePendingRequests(filteredRequests);
  return true;
}

export function hasPendingRequest(targetName: string): boolean {
  const requests = getPendingRequests();
  return requests.some(
    r => r.targetName.toLowerCase() === targetName.toLowerCase() && r.status === 'pending'
  );
}

export function acceptRequest(id: string): PendingRequest | null {
  const requests = getPendingRequests();
  const request = requests.find(r => r.id === id);

  if (!request) return null;

  request.status = 'accepted';
  savePendingRequests(requests);

  // Auto-remove accepted requests after returning
  setTimeout(() => {
    const updatedRequests = getPendingRequests().filter(r => r.id !== id);
    savePendingRequests(updatedRequests);
  }, 100);

  return request;
}

// Simulate auto-accept for demo purposes (would be real API in production)
export function simulateAutoAccept(requestId: string, delayMs: number = 5000): void {
  setTimeout(() => {
    const requests = getPendingRequests();
    const request = requests.find(r => r.id === requestId);

    if (request && request.status === 'pending') {
      acceptRequest(requestId);
      // Trigger a custom event to notify UI
      window.dispatchEvent(new CustomEvent('buddy-request-accepted', {
        detail: { requestId, targetName: request.targetName }
      }));
    }
  }, delayMs);
}
