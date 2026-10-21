// Builds the absolute URL the Google OAuth flow should return to in this admin origin.
export const googleReturnUrl = (path = '/login') => `${window.location.origin}${path}`;

// Reads the google_ticket query param from a URL search string.
export const readGoogleTicketId = (search) => {
  // Parsed query string from the OAuth return URL.
  const params = new URLSearchParams(search);
  return String(params.get('google_ticket') || '').trim();
};

// Polls the ticket endpoint until Google sign-in finishes or the attempt budget expires.
export const waitForGoogleTicket = async (
  fetchTicket,
  ticketId,
  { attempts = 20, delayMs = 400 } = {}
) => {
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    // Latest ticket status payload from the backend.
    const ticket = await fetchTicket(ticketId);
    if (ticket.status !== 'pending') {
      return ticket;
    }
    await new Promise((resolve) => {
      setTimeout(resolve, delayMs);
    });
  }
  return { status: 'expired', message: 'Google sign-in expired. Try again.' };
};
