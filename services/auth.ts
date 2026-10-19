import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  EmailAuthProvider,
  reauthenticateWithCredential,
  updatePassword,
  signOut,
  sendPasswordResetEmail,
} from 'firebase/auth';

import { auth } from './firebaseClient';

import { useUserStore } from '../lib/user';

// -------------------------- User friendly error messages -------------------------- //
const errorMessage = (code: string) => {
  switch (code) {
    case 'auth/invalid-credential': {
      return 'Incorrect email or password.';
    }

    case 'auth/weak-password': {
      return 'Password must be at least 6 characters.';
    }

    case 'auth/invalid-email': {
      return 'Please enter a valid email address.';
    }

    case 'auth/email-already-in-use': {
      return 'An account with this email already exists.';
    }

    case 'auth/too-many-requests': {
      return 'Too many login attempts. Please try again later.';
    }

    case 'auth/network-request-failed': {
      return 'Network error. Please check your internet connection.';
    }

    default: {
      return 'Something went wrong';
    }
  }
};

// -------------------------- signup handler -------------------------- //
const updateAuth = async (token: string) => {
  const { setUser, setFavs } = useUserStore.getState();

  // 3. Set cookie with token
  await fetch('/api/session/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ token }),
  });

  // 1. Scan full profile
  const res = await fetch('/api/auth/user-data');
  const data = await res.json();

  setUser(data.user);
  setFavs(data.favourites);
  return true;
};

export const signup = async (
  email: string,
  password: string,
  username: string,
) => {
  try {
    // 1. Create user with email and password
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password,
    );
    const user = userCredential.user;

    // 2. Update user profile with display name (or fallback to email prefix)`
    const displayName = username || email.split('@')[0];
    await updateProfile(user, { displayName });

    // 4. Update current user profile in Zustand and set cookie
    const token = await user.getIdToken();
    await updateAuth(token);

    // 3. Create user document in Firestore with full profile
    await fetch('/api/auth/upload-data', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username: displayName }),
    });

    return { message: 'User signed up with full profile!' };
  } catch (error) {
    return { error: errorMessage(error.code) };
  }
};

// -------------------------- login handler -------------------------- //
export const login = async (email: string, password: string) => {
  try {
    // 1. Sign in with email and password
    const userCredential = await signInWithEmailAndPassword(
      auth,
      email,
      password,
    );
    const user = userCredential.user;

    // 2. Update current user profile in Zustand and set cookie
    const token = await user.getIdToken();
    await updateAuth(token);

    return { message: 'User logged in with profile:', user };
  } catch (error) {
    return { error: errorMessage(error.code) };
  }
};

// -------------------------- change password handler -------------------------- //
export async function changePassword(
  currentPassword: string,
  newPassword: string,
) {
  const user = auth.currentUser;

  if (!user || !user.email) {
    return { error: 'You must be logged in' };
  }

  try {
    // Verify the current password
    const credential = EmailAuthProvider.credential(
      user.email,
      currentPassword,
    );

    await reauthenticateWithCredential(user, credential);

    // Change to the new password
    await updatePassword(user, newPassword);

    return { message: 'Password changed successfully' };
  } catch (error) {
    let message: string;

    if (error.code === 'auth/invalid-credential') {
      message = 'Incorrect current password';
    } else {
      message = errorMessage(error.code);
    }
    return { message };
  }
}

// -------------------------- Update username handler -------------------------- //
export async function updateDisplayName(username: string) {
  const user = auth.currentUser;

  if (!user) {
    return { error: 'You must be logged in' };
  }

  try {
    await updateProfile(user, {
      displayName: username,
    });

    return { message: 'Username updated', name: username };
  } catch (error) {
    console.error(error);
    return { error: 'Failed to update display name' };
  }
}

// -------------------------- Logout handler -------------------------- //
export const logout = async () => {
  const { setUser, setFavs } = useUserStore.getState();

  await signOut(auth);
  await fetch('/api/session/logout', { method: 'POST' });

  setUser(null);
  setFavs([]);
};

// -------------------------- Forget password handler -------------------------- //
export const forgetPassword = async (email: string) => {
  await sendPasswordResetEmail(auth, email);
};
