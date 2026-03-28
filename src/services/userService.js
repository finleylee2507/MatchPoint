import { dbSet } from "../utils/firebase";

export const addNewUser = (newUser, uid) => {
  dbSet("users/" + uid, newUser);
};
