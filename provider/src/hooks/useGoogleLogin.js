/**
 * useGoogleLogin.js
 *
 * This file exports a custom React hook, `useGoogleLogin`, which manages the logic for handling
 * Google OAuth sign-in within a React application using React Router.
 *
 * ------ Explanation ------
 *
 * Purpose:
 * - To facilitate user authentication via Google OAuth, handling both the login initiation
 *   and the post-login callback flow.
 * - To ensure that only users with the correct role (passed as a parameter) can sign in.
 * - To integrate returned Google authentication tickets into the app session, and direct
 *   users appropriately based on authentication state and errors.
 *
 * Key Concepts:
 * - `useGoogleLogin` is a hook that provides all the logic for handling the Google login flow.
 * - React Router's `useLocation` and `useNavigate` are used to read URL params (like the
 *   callback ticket from Google) and perform redirects/navigation.
 * - `useEffect` is used to run side-effects, specifically to detect if a Google sign-in
 *   callback is present (by checking ticket ID in the URL), and then to process the login.
 * - Utility functions like `getGoogleTicket`, `startGoogleLogin`, and helpers from
 *   `../utils/googleAuth` are used to interact with the app's backend and the Google OAuth flow.
 * 
 * How It Works:
 * - When the hook is used on a page and the user returns from Google's OAuth consent screen,
 *   the URL will contain a ticket ID. `useEffect` detects this.
 * - The hook starts waiting for the ticket to be ready (the backend processing of the OAuth response).
 * - When the ticket is ready, it verifies the user is of the required role and has a valid token.
 * - On success, it persists the session and navigates to the app home page.
 * - On error, it invokes the provided `onError` handler and navigates back to the original location.
 * - It handles busy/loading state during the process and cleans up if the component unmounts.
 *
 * This file does not render any UI directly; it's a reusable logic module for sign-in flows.
 */

import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getGoogleTicket, startGoogleLogin } from '../api/auth';
import { googleReturnUrl, readGoogleTicketId, waitForGoogleTicket } from '../utils/googleAuth';

export const useGoogleLogin = ({
  role,
  allowCreate = false,
  returnPath,
  persistSession,
  onError,
  wrongRoleMessage,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [googleBusy, setGoogleBusy] = useState(false);

  useEffect(() => {
    const ticketId = readGoogleTicketId(location.search);
    if (!ticketId) {
      return undefined;
    }

    let cancelled = false;
    const finishGoogle = async () => {
      setGoogleBusy(true);
      try {
        const ticket = await waitForGoogleTicket(getGoogleTicket, ticketId);
        if (cancelled) {
          return;
        }
        if (ticket.status === 'ready' && ticket.token && ticket.user) {
          if (ticket.user.role !== role) {
            onError(wrongRoleMessage);
            navigate(location.pathname, { replace: true });
            return;
          }
          persistSession(ticket.token, ticket.user);
          navigate('/', { replace: true });
          return;
        }
        onError(ticket.message || 'Google sign-in failed. Try again.');
        navigate(location.pathname, { replace: true });
      } catch (error) {
        if (!cancelled) {
          onError(error.message || 'Google sign-in failed. Try again.');
          navigate(location.pathname, { replace: true });
        }
      } finally {
        setGoogleBusy(false);
      }
    };

    void finishGoogle();
    return () => {
      cancelled = true;
    };
  }, [location.pathname, location.search, navigate, onError, persistSession, role, wrongRoleMessage]);

  const start = async () => {
    setGoogleBusy(true);
    try {
      const startResult = await startGoogleLogin({
        role,
        allowCreate,
        returnTo: googleReturnUrl(returnPath),
      });
      window.location.assign(startResult.authUrl);
    } catch (error) {
      onError(error.message || 'Google sign-in failed. Try again.');
      setGoogleBusy(false);
    }
  };

  return { googleBusy, startGoogle: start };
};
