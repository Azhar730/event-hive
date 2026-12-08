import { pool } from "../../db";
import type { IUser } from "./user.interface";
import bcrypt from "bcryptjs";



const getAllUsersFromDB = async () => {
  const result = await pool.query(
    `
        SELECT * FROM users
        `,
  );
  return result;
};

const getSingleUserFromDB = async (id: string) => {
  const result = await pool.query(
    `
        SELECT * FROM users WHERE id=$1
        `,
    [id],
  );
  return result;
};

const updateUserFromDB = async (payload: any, id: string) => {
  const { name, password, age, is_Active } = payload;

  const result = await pool.query(
    `
        UPDATE users
        SET
        name = COALESCE($1, name),  
        password = COALESCE($2, password),
        age = COALESCE($3, age),
        is_Active = COALESCE($4, is_Active),
        updated_at = NOW() 
        WHERE id=$5 RETURNING *
        `,
        [name ?? null, password ?? null, age ?? null, is_Active ?? null, id],
  );
  return result;
};

const deleteUserFromDB = async (id: string) => {
  const result = await pool.query(
    `
    DELETE FROM users WHERE id=$1  
      `,
    [id],
  );
  return result;
};
export const userService = {
  getAllUsersFromDB,
  getSingleUserFromDB,
  updateUserFromDB,
  deleteUserFromDB,
};
