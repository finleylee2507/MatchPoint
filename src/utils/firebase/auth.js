import {
  GithubAuthProvider,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import { useEffect, useState } from "react";
import { auth } from "./config";

export const signInWithGoogle = () => {
  signInWithPopup(auth, new GoogleAuthProvider());
};

export const signInWithGitHub = () => {
  signInWithPopup(auth, new GithubAuthProvider());
};

const firebaseSignOut = () => signOut(auth);
export { firebaseSignOut as signOut };

// Returns the current user object if signed in, otherwise undefined
export const useAuthState = () => {
  const [user, setUser] = useState();
  useEffect(() => onAuthStateChanged(auth, setUser), []);
  return user;
};
