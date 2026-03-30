import { child, onValue, push, ref, remove, set, update } from "firebase/database";
import { useEffect, useState } from "react";
import { database } from "./config";

// Realtime listener hook
export const useDbData = (path) => {
  const [data, setData] = useState();
  const [error, setError] = useState(null);

  useEffect(
    () =>
      onValue(
        ref(database, path),
        (snapshot) => setData(snapshot.val()),
        (error) => setError(error),
      ),
    [path],
  );

  return [data, error];
};

// Generic CRUD primitives
export const dbSet = (path, data) => set(ref(database, path), data);

export const dbUpdate = (path, data) => update(child(ref(database), path), data);

export const dbRemove = (path) => remove(ref(database, path));

export const dbPush = (path) => push(child(ref(database), path)).key;
