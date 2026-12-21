package com.aquashine.booking.repository;

import com.aquashine.booking.domain.Booking;
import com.aquashine.booking.domain.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    boolean existsByBookingCode(String bookingCode);

    /** All bookings on a date that still hold capacity (everything except cancelled). */
    @Query("select b from Booking b where b.bookingDate = :date and b.status <> com.aquashine.booking.domain.BookingStatus.CANCELLED")
    List<Booking> findActiveForDate(@Param("date") LocalDate date);

    List<Booking> findAllByOrderByBookingDateDescStartTimeDesc();
}
