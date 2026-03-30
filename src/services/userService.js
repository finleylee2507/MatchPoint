import { dbSet } from "../utils";

export const addNewUser = (newUser, uid) => {
  dbSet("users/" + uid, newUser);
};
