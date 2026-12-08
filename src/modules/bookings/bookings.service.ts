import { pool } from "../../db";
import type { IBooking } from "./bookings.interface";

const createBookingIntoDB = async (payload: IBooking,userId:string) => {
  const { event_id, tickets_booked } = payload;

  // Step 1: Validate tickets
  if (!Number.isInteger(tickets_booked) || tickets_booked < 1) {
  const error: any = new Error("Validation Error");
  error.statusCode = 400;
  error.errors = [
    {
      field: "tickets_booked",
      message: "Must be at least 1",
    },
  ];

  throw error;
}

  // Step 2: Check attendee
  const attendee = await pool.query(
    `SELECT id, role FROM users WHERE id = $1`,
    [userId],
  );

  if (attendee.rows.length === 0) {
    throw new Error("Attendee not found!");
  }

  if (attendee.rows[0].role !== "attendee") {
    throw new Error("Only attendees can book events!");
  }

  // Step 3: Check event
  const event = await pool.query(
    `SELECT id, price, available_seats FROM events WHERE id = $1`,
    [event_id],
  );

  if (event.rows.length === 0) {
    throw new Error("Event not found!");
  }

  // Step 4: Check available seats
  if (event.rows[0].available_seats < tickets_booked) {
    throw new Error("Not enough available seats!");
  }

  // Step 5: Create booking and calculate total price
  const result = await pool.query(
    `
    INSERT INTO bookings
    (event_id, attendee_id, tickets_booked, total_price)
    VALUES (
      $1,
      $2,
      $3::INTEGER,
      (SELECT price FROM events WHERE id = $1) * $3::INTEGER
    )
    RETURNING *
    `,
    [event_id, userId, tickets_booked],
  );

  // Step 6: Update available seats
  await pool.query(
    `
    UPDATE events
    SET available_seats = available_seats - $1,
        updated_at = NOW()
    WHERE id = $2
    `,
    [tickets_booked, event_id],
  );

  return result;
};

const getAllBookingFromDB = async () => {
  const result = await pool.query(
    `
    SELECT
      b.id,
      json_build_object(
        'id', e.id,
        'title', e.title,
        'date', e.date,
        'location', e.location
      ) AS event,
      b.tickets_booked,
      b.total_price,
      b.status,
      b.created_at

    FROM bookings AS b
    INNER JOIN events AS e
    ON b.event_id = e.id

    ORDER BY b.created_at DESC
    `,
  );

  return result;
};

const getSingleBookingFromDB = async (id: string) => {
  const result = await pool.query(
    `
    SELECT
      b.id,
      json_build_object(
        'id', e.id,
        'title', e.title,
        'date', e.date,
        'location', e.location
      ) AS event,
      b.tickets_booked,
      b.total_price,
      b.status,
      b.created_at

    FROM bookings AS b
    INNER JOIN events AS e
    ON b.event_id = e.id

    WHERE b.id = $1
    `,
    [id],
  );

  return result;
};



const getUserBookingsFromDB = async (userId: string) => {
  const result = await pool.query(
    `
    SELECT
      b.id,
      json_build_object(
        'id', e.id,
        'title', e.title,
        'date', e.date,
        'location', e.location
      ) AS event,
      b.tickets_booked,
      b.total_price,
      b.status,
      b.created_at

    FROM bookings AS b
    INNER JOIN events AS e
    ON b.event_id = e.id

    WHERE b.attendee_id = $1

    ORDER BY b.created_at DESC
    `,
    [userId],
  );

  return result;
};




const cancelBookingIntoDB = async (id: string, userId: string) => {
  // Step 1: Find booking with event date
  const booking = await pool.query(
    `
    SELECT
      b.*,
      e.date AS event_date
    FROM bookings AS b
    INNER JOIN events AS e
    ON b.event_id = e.id
    WHERE b.id = $1
    `,
    [id],
  );

  // Step 2: Check booking exists
  if (booking.rows.length === 0) {
    const error: any = new Error("Booking not found!");
    error.statusCode = 404;
    throw error;
  }

  const bookingData = booking.rows[0];

  // Step 3: Check booking ownership
  if (bookingData.attendee_id !== Number(userId)) {
    const error: any = new Error("You are not authorized to cancel this booking!");
    error.statusCode = 403;
    throw error;
  }

  // Step 4: Check booking status
  if (bookingData.status === "cancelled") {
    const error: any = new Error("Booking already cancelled!");
    error.statusCode = 409;
    throw error;
  }

  // Step 5: Check event date
  if (new Date(bookingData.event_date) <= new Date()) {
    const error: any = new Error("Cannot cancel booking after the event has started!");
    error.statusCode = 400;
    throw error;
  }

  // Step 6: Update booking status
  const result = await pool.query(
    `
    UPDATE bookings
    SET status = 'cancelled',
        updated_at = NOW()
    WHERE id = $1
    RETURNING *
    `,
    [id],
  );

  // Step 7: Restore available seats
  await pool.query(
    `
    UPDATE events
    SET available_seats = available_seats + $1,
        updated_at = NOW()
    WHERE id = $2
    `,
    [bookingData.tickets_booked, bookingData.event_id],
  );

  return result;
};



export const bookingService = {
  createBookingIntoDB,
  getAllBookingFromDB,
  getSingleBookingFromDB,
  getUserBookingsFromDB,
  cancelBookingIntoDB
};
