package com.aquashine.booking.web;

import com.aquashine.booking.dto.Dtos;
import com.aquashine.booking.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

/** Customer-facing endpoints. No login required. */
@RestController
@RequestMapping("/api")
public class PublicController {

    private final BookingService bookingService;

    public PublicController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @GetMapping("/services")
    public List<Dtos.CarServiceDto> services() {
        return bookingService.activeServices();
    }

    @GetMapping("/booking-options")
    public Dtos.BookingOptions bookingOptions() {
        return bookingService.bookingOptions();
    }

    @GetMapping("/availability")
    public Dtos.Availability availability(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam Long serviceId) {
        return bookingService.availability(date, serviceId);
    }

    @PostMapping("/bookings")
    @ResponseStatus(HttpStatus.CREATED)
    public Dtos.BookingResponse createBooking(@Valid @RequestBody Dtos.BookingRequest request) {
        return bookingService.createBooking(request);
    }
}
