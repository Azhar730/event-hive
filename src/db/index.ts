import { Pool } from "pg";
import config from "../config";

export const pool = new Pool({
  connectionString: config.connection_string,
});

export const initDB = async () => {
  try {
    await pool.query(
      `
                CREATE TABLE IF NOT EXISTS users(
                id SERIAL PRIMARY KEY,
                name VARCHAR(255),
                email VARCHAR(255) UNIQUE,
                password VARCHAR(255),
                role VARCHAR(20) DEFAULT 'attendee' CHECK (role IN ('attendee', 'organizer')),

                created_at TIMESTAMP DEFAULT NOW(),
                updated_at TIMESTAMP DEFAULT NOW()
                )
            `,
    );
    await pool.query(
      `
                CREATE TABLE IF NOT EXISTS events(
                id SERIAL PRIMARY KEY,
                title VARCHAR(255),
                description TEXT,
                category VARCHAR(255),
                date TIMESTAMP,
                location VARCHAR(255),
                total_seats INT CHECK (total_seats > 0),
                available_seats INT CHECK (available_seats >= 0 AND available_seats <= total_seats),
                price NUMERIC(10, 2) CHECK (price >= 0),
                organizer_id INT REFERENCES users(id) ON DELETE CASCADE,

                created_at TIMESTAMP DEFAULT NOW(),
                updated_at TIMESTAMP DEFAULT NOW()
                )
            `,
    );
    await pool.query(
      `
                CREATE TABLE IF NOT EXISTS bookings(
                id SERIAL PRIMARY KEY,
                event_id INT REFERENCES events(id) ON DELETE CASCADE,
                attendee_id INT REFERENCES users(id) ON DELETE CASCADE,
                tickets_booked INT CHECK(tickets_booked>0),
                total_price NUMERIC(10, 2) CHECK (total_price >= 0),
                status VARCHAR(20) DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled')),
                created_at TIMESTAMP DEFAULT NOW(),
                updated_at TIMESTAMP DEFAULT NOW()
                )
            `,
    );

    console.log("Database Connected!!");
  } catch (error) {
    console.log(error);
  }
};
