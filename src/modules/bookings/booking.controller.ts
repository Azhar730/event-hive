import type { Request, Response } from "express";
import { bookingService } from "./bookings.service";

const createBooking = async (req: Request, res: Response) => {
  try {
    const result = await bookingService.createBookingIntoDB(
      req.body,
      req?.user?.id,
    );

    res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: result.rows[0],
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      errors: error.errors || [],
    });
  }
};

const getAllBooking = async (req: Request, res: Response) => {
  try {
    const result = await bookingService.getAllBookingFromDB();
    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: result.rows,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
};

const getSingleBooking = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await bookingService.getSingleBookingFromDB(id as string);
    if (result.rowCount === 0) {
      res.status(404).json({
        success: false,
        message: "Event not found!!",
      });
    }

    res.status(200).json({
      success: true,
      message: "Booking retrived successfully",
      data: result.rows[0],
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
};
const getUserBookings = async (req: Request, res: Response) => {
  try {
    const result = await bookingService.getSingleBookingFromDB(
      req?.user?.id as string,
    );
    if (result.rowCount === 0) {
      res.status(404).json({
        success: false,
        message: "Event not found!!",
      });
    }

    res.status(200).json({
      success: true,
      message: "Bookings retrived successfully",
      data: result.rows[0],
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
};

const cancelBooking = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const result = await bookingService.cancelBookingIntoDB(
      id as string,
      req?.user?.id as string,
    );

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: result.rows[0],
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const bookingController = {
  createBooking,
  getAllBooking,
  getSingleBooking,
  getUserBookings,
  cancelBooking,
};
