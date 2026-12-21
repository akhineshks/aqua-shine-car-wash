package com.aquashine.booking.service;

import com.aquashine.booking.domain.Booking;
import com.aquashine.booking.domain.BookingStatus;
import com.aquashine.booking.domain.BusinessSettings;
import com.aquashine.booking.domain.CarService;
import com.aquashine.booking.domain.Customer;
import com.aquashine.booking.domain.Vehicle;
import com.aquashine.booking.domain.VehicleType;
import com.aquashine.booking.dto.Dtos;
import com.aquashine.booking.exception.ApiException;
import com.aquashine.booking.repository.BookingRepository;
import com.aquashine.booking.repository.BusinessSettingsRepository;
import com.aquashine.booking.repository.CarServiceRepository;
import com.aquashine.booking.repository.CustomerRepository;
import com.aquashine.booking.repository.UnavailableDateRepository;
import com.aquashine.booking.repository.VehicleRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Availability and booking rules. All checks run here on the server, so the
 * frontend cannot bypass them.
 */
@Service
public class BookingService {

    public static final ZoneId BUSINESS_ZONE = ZoneId.of("Asia/Kolkata");
    public static final int MAX_DAYS_AHEAD = 60;

    private static final String CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final SecureRandom RANDOM = new SecureRandom();

    private final CarServiceRepository services;
    private final BusinessSettingsRepository settingsRepository;
    private final BookingRepository bookings;
    private final UnavailableDateRepository unavailableDates;
    private final CustomerRepository customers;
    private final VehicleRepository vehicles;

    public BookingService(CarServiceRepository services,
                          BusinessSettingsRepository settingsRepository,
                          BookingRepository bookings,
                          UnavailableDateRepository unavailableDates,
                          CustomerRepository customers,
                          VehicleRepository vehicles) {
        this.services = services;
        this.settingsRepository = settingsRepository;
        this.bookings = bookings;
        this.unavailableDates = unavailableDates;
        this.customers = customers;
        this.vehicles = vehicles;
    }

    // ---------- Public read endpoints ----------

    @Transactional(readOnly = true)
    public List<Dtos.CarServiceDto> activeServices() {
        return services.findAllByActiveTrueOrderByIdAsc().stream().map(CarServiceMapper::toDto).toList();
    }

    @Transactional(readOnly = true)
    public Dtos.BookingOptions bookingOptions() {
        BusinessSettings s = loadSettings();
        List<Dtos.VehicleTypeOption> types = Arrays.stream(VehicleType.values())
                .map(t -> new Dtos.VehicleTypeOption(t.name(), t.getLabel(), t.getPriceMultiplier()))
                .toList();
        return new Dtos.BookingOptions(
                s.getBusinessName(),
                s.getWhatsappNumber(),
                BusinessSettings.PLACEHOLDER_WHATSAPP.equals(s.getWhatsappNumber()),
                s.getOpeningTime(),
                s.getClosingTime(),
                s.getSlotMinutes(),
                workingDayCodes(s).stream().toList(),
                types);
    }

    /** Free start times ("HH:mm") for one service on one date. */
    @Transactional(readOnly = true)
    public Dtos.Availability availability(LocalDate date, Long serviceId) {
        CarService service = activeService(serviceId);
        BusinessSettings s = loadSettings();
        LocalDate today = LocalDate.now(BUSINESS_ZONE);
        if (!isBookableDate(date, s, today)) {
            return new Dtos.Availability(date, List.of());
        }

        List<Booking> existing = bookings.findActiveForDate(date);
        int duration = service.getDurationMinutes();
        int open = minutes(s.getOpeningTime());
        int close = minutes(s.getClosingTime());
        int nowMinutes = nowMinutes();
        boolean isToday = date.equals(today);

        List<String> slots = new ArrayList<>();
        for (int start = open; start + duration <= close; start += s.getSlotMinutes()) {
            if (isToday && start <= nowMinutes) {
                continue;
            }
            if (fits(start, duration, s, existing)) {
                slots.add(format(start));
            }
        }
        return new Dtos.Availability(date, slots);
    }

    // ---------- Booking write ----------

    /**
     * Creates a booking. The settings row is locked first, so concurrent requests
     * run one after another. Availability is then checked against committed data.
     */
    @Transactional
    public Dtos.BookingResponse createBooking(Dtos.BookingRequest req) {
        // 1) Lock first. This must be the first database read in this transaction
        //    so the later reads see every booking committed before the lock was released.
        BusinessSettings s = settingsRepository.findForUpdate()
                .orElseThrow(() -> new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Business settings are missing."));

        CarService service = activeService(req.serviceId());
        LocalDate today = LocalDate.now(BUSINESS_ZONE);
        LocalDate date = req.bookingDate();

        if (date.isBefore(today) || date.isAfter(today.plusDays(MAX_DAYS_AHEAD))) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Please choose a date from today up to " + MAX_DAYS_AHEAD + " days ahead.");
        }
        if (!isOpenOn(date, s)) {
            throw new ApiException(HttpStatus.CONFLICT, "We are closed on that date. Please choose another day.");
        }

        int start = minutes(req.startTime());
        int duration = service.getDurationMinutes();
        int open = minutes(s.getOpeningTime());
        boolean onGrid = req.startTime().getSecond() == 0
                && start >= open
                && (start - open) % s.getSlotMinutes() == 0
                && start + duration <= minutes(s.getClosingTime());
        if (!onGrid) {
            throw new ApiException(HttpStatus.CONFLICT, "That start time is not a valid slot.");
        }
        if (date.equals(today) && start <= nowMinutes()) {
            throw new ApiException(HttpStatus.CONFLICT, "That time has already passed today.");
        }

        List<Booking> existing = bookings.findActiveForDate(date);
        if (!fits(start, duration, s, existing)) {
            throw new ApiException(HttpStatus.CONFLICT,
                    "Sorry, that slot was just booked. Please choose another time.");
        }

        // Customer: reuse by mobile number, otherwise create.
        Customer customer = customers.findByMobile(req.mobile()).orElseGet(Customer::new);
        customer.setFullName(req.customerName().trim());
        customer.setMobile(req.mobile());
        customer.setWhatsappNumber(req.whatsappNumber());
        customer = customers.save(customer);

        // Vehicle: reuse by registration number, otherwise create.
        String registration = normalizeRegistration(req.registrationNumber());
        Vehicle vehicle = vehicles.findByRegistrationNumber(registration).orElseGet(Vehicle::new);
        vehicle.setCustomer(customer);
        vehicle.setVehicleType(req.vehicleType());
        vehicle.setModel(req.vehicleModel().trim());
        vehicle.setRegistrationNumber(registration);
        vehicle = vehicles.save(vehicle);

        // Price is calculated here from the database. The client price is never trusted.
        Booking booking = new Booking();
        booking.setBookingCode(newBookingCode());
        booking.setCustomer(customer);
        booking.setVehicle(vehicle);
        booking.setService(service);
        booking.setServiceName(service.getName());
        booking.setBookingDate(date);
        booking.setStartTime(req.startTime());
        booking.setEndTime(LocalTime.of((start + duration) / 60, (start + duration) % 60));
        booking.setPrice(req.vehicleType().priceFor(service.getPriceInr()));
        booking.setStatus(BookingStatus.PENDING);
        booking.setInstructions(blankToNull(req.instructions()));
        booking.setCreatedAt(Instant.now());

        return toPublicResponse(bookings.save(booking));
    }

    // ---------- Rules ----------

    private boolean isBookableDate(LocalDate date, BusinessSettings s, LocalDate today) {
        if (date.isBefore(today) || date.isAfter(today.plusDays(MAX_DAYS_AHEAD))) {
            return false;
        }
        return isOpenOn(date, s);
    }

    /** True if the day is a working day and not on the unavailable-dates list. */
    private boolean isOpenOn(LocalDate date, BusinessSettings s) {
        String dayCode = date.getDayOfWeek().name().substring(0, 3);
        if (!workingDayCodes(s).contains(dayCode)) {
            return false;
        }
        return !unavailableDates.existsByDate(date);
    }

    /**
     * Checks every minute of [start, start+duration) against the break and the
     * capacity limit, so overlapping bookings cannot exceed maxConcurrentBookings.
     */
    private boolean fits(int start, int duration, BusinessSettings s, List<Booking> existing) {
        int end = start + duration;
        if (s.getBreakStart() != null && s.getBreakEnd() != null) {
            int breakFrom = minutes(s.getBreakStart());
            int breakTo = minutes(s.getBreakEnd());
            if (start < breakTo && end > breakFrom) {
                return false;
            }
        }
        for (int t = start; t < end; t++) {
            final int minute = t;
            long concurrent = existing.stream()
                    .filter(b -> minutes(b.getStartTime()) <= minute && minute < minutes(b.getEndTime()))
                    .count();
            if (concurrent >= s.getMaxConcurrentBookings()) {
                return false;
            }
        }
        return true;
    }

    // ---------- Helpers ----------

    private CarService activeService(Long id) {
        return services.findById(id)
                .filter(CarService::isActive)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "That service is not available."));
    }

    private BusinessSettings loadSettings() {
        return settingsRepository.findById(BusinessSettings.SINGLETON_ID)
                .orElseThrow(() -> new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Business settings are missing."));
    }

    static Set<String> workingDayCodes(BusinessSettings s) {
        return Arrays.stream(s.getWorkingDays().split(","))
                .map(String::trim)
                .map(String::toUpperCase)
                .filter(code -> !code.isEmpty())
                .collect(Collectors.toSet());
    }

    private int nowMinutes() {
        LocalTime now = LocalTime.now(BUSINESS_ZONE);
        return now.getHour() * 60 + now.getMinute();
    }

    static int minutes(LocalTime t) {
        return t.getHour() * 60 + t.getMinute();
    }

    static String format(int minutesOfDay) {
        return String.format("%02d:%02d", minutesOfDay / 60, minutesOfDay % 60);
    }

    static String normalizeRegistration(String raw) {
        return raw.replaceAll("\\s+", "").toUpperCase();
    }

    private String newBookingCode() {
        for (int attempt = 0; attempt < 10; attempt++) {
            StringBuilder sb = new StringBuilder("AQS");
            for (int i = 0; i < 6; i++) {
                sb.append(CODE_ALPHABET.charAt(RANDOM.nextInt(CODE_ALPHABET.length())));
            }
            String code = sb.toString();
            if (!bookings.existsByBookingCode(code)) {
                return code;
            }
        }
        throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Could not create a booking ID. Please try again.");
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    static Dtos.BookingResponse toPublicResponse(Booking b) {
        return new Dtos.BookingResponse(
                b.getBookingCode(),
                b.getCustomer().getFullName(),
                b.getCustomer().getMobile(),
                b.getVehicle().getVehicleType(),
                b.getVehicle().getModel(),
                b.getVehicle().getRegistrationNumber(),
                b.getServiceName(),
                b.getBookingDate(),
                b.getStartTime(),
                b.getEndTime(),
                b.getPrice(),
                b.getStatus(),
                b.getInstructions());
    }
}
