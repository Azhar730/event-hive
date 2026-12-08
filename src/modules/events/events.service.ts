import { pool } from "../../db";
import type { IEvent } from "./events.interface";

const createEventIntoDB = async (payload: IEvent,userId:any) => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    available_seats,
    price
  } = payload;

  // Step 1: Check organizer
  const organizer = await pool.query(
    `
    SELECT id, role FROM users WHERE id = $1
    `,
    [userId],
  );
  // Step 2: Check user exists
  if (organizer.rows.length === 0) {
    throw new Error("Organizer not found!");
  }

  // Step 3: Check user role
  if (organizer.rows[0].role !== "organizer") {
    throw new Error("Only organizers can create events!");
  }
  const result = await pool.query(
    `
        INSERT INTO events (title,description,category,date,location,total_seats,available_seats,price,organizer_id)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *
        `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      total_seats,
      price,
      userId,
    ],
  );
  return result;
};

const getAllEventFromDB = async () => {
  const result = await pool.query(
    `
        SELECT * FROM events
        `,
  );
  return result;
};



const getSingleEventFromDB = async (id: string) => {
  const result = await pool.query(
    `
    SELECT
      e.id,
      e.title,
      e.description,
      e.category,
      e.date,
      e.location,
      e.total_seats,
      e.available_seats,
      e.price,
      e.organizer_id,

      json_build_object(
        'id', u.id,
        'name', u.name,
        'email', u.email
      ) AS organizer,

      e.created_at,
      e.updated_at

    FROM events AS e
    INNER JOIN users AS u
    ON e.organizer_id = u.id

    WHERE e.id = $1
    `,
    [id],
  );

  return result;
};



const updateEventFromDB = async (payload: IEvent, id: string) => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    available_seats,
    price,
    organizer_id,
  } = payload;

  // Step 1: Check organizer
  const organizer = await pool.query(
    `
    SELECT id, role FROM users WHERE id = $1
    `,
    [organizer_id],
  );

  // Step 2: Check user exists
  if (organizer.rows.length === 0) {
    throw new Error("Organizer not found!");
  }

  // Step 3: Check user role
  if (organizer.rows[0].role !== "organizer") {
    throw new Error("Only organizers can create events!");
  }

  const result = await pool.query(
    `
        UPDATE events
        SET
        title = COALESCE($1, title),  
        description = COALESCE($2, description),
        category = COALESCE($3, category),
        date = COALESCE($4, date),
        location = COALESCE($5, location),
        total_seats = COALESCE($6, total_seats),
        available_seats = COALESCE($7, available_seats),
        price = COALESCE($8, price),
        organizer_id = COALESCE($9, organizer_id),
        updated_at = NOW() 
        WHERE id=$10 RETURNING *
        `,
    [
      title ?? null,
      description ?? null,
      category ?? null,
      date ?? null,
      location ?? null,
      total_seats ?? null,
      available_seats ?? null,
      price ?? null,
      organizer_id ?? null,
      id,
    ],
  );
  return result;
};

const deleteEventFromDB = async (id: string) => {
  const result = await pool.query(
    `
    DELETE FROM events WHERE id=$1  
      `,
    [id],
  );
  return result;
};

export const eventService = {
  createEventIntoDB,
  getAllEventFromDB,
  getSingleEventFromDB,
  updateEventFromDB,
  deleteEventFromDB,
};