import { Router } from "express";
import { bookingController } from "./booking.controller";
import auth from "../../middleware/auth";
import { USER_ROLE } from "../../types";

const router = Router();

router.post(
  "/",
  auth(USER_ROLE.attendee,USER_ROLE.organizer),
  bookingController.createBooking,
);
router.get("/", bookingController.getAllBooking);
router.get("/:id", bookingController.getSingleBooking);
router.get("/", auth(USER_ROLE.attendee,USER_ROLE.organizer), bookingController.getUserBookings);
router.patch(
  "/bookings/:id/cancel",
  auth(USER_ROLE.attendee,USER_ROLE.organizer),
  bookingController.cancelBooking,
);

export const bookingRoute = router;
