// googleReturnUrl builds the full address Google should send the browser back to.
// path is the page on this site, usually /login or /signup. origin is the current site, such as http://localhost:5176.
export const googleReturnUrl = (path = '/login') => `${window.location.origin}${path}`;

// readGoogleTicketId reads google_ticket from the query string after Google sends the user back.
// search is location.search, for example "?google_ticket=abc". An empty string means there is no ticket.
export const readGoogleTicketId = (search) => {
  // params is the parsed query string so we can read one named value.
  const params = new URLSearchParams(search);
  return String(params.get('google_ticket') || '').trim();
};

// waitForGoogleTicket asks the API for the login ticket until it is no longer pending.
// fetchTicket loads one ticket. ticketId is the id from the URL.
// attempts is how many times to ask. delayMs is the pause between asks.
export const waitForGoogleTicket = async (
  fetchTicket,
  ticketId,
  { attempts = 20, delayMs = 400 } = {}
) => {
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    // ticket is the latest status from the server: pending, ready, failed, or expired.
    const ticket = await fetchTicket(ticketId);
    // Anything other than pending means Google sign-in has finished, so stop waiting.
    if (ticket.status !== 'pending') {
      return ticket;
    }
    // Wait before the next ask so we do not hammer the API while Google is still working.
    await new Promise((resolve) => {
      setTimeout(resolve, delayMs);
    });
  }
  // Every attempt stayed pending, so the sign-in is treated as expired.
  return { status: 'expired', message: 'Google sign-in expired. Try again.' };
};
