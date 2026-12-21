package com.aquashine.booking.service;

import com.aquashine.booking.domain.Booking;
import com.aquashine.booking.domain.BookingStatus;
import com.aquashine.booking.domain.BusinessSettings;
import com.aquashine.booking.domain.CarService;
import com.aquashine.booking.domain.UnavailableDate;
import com.aquashine.booking.dto.Dtos;
import com.aquashine.booking.exception.ApiException;
import com.aquashine.booking.repository.BookingRepository;
import com.aquashine.booking.repository.BusinessSettingsRepository;
import com.aquashine.booking.repository.CarServiceRepository;
import com.aquashine.booking.repository.UnavailableDateRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;

/** Business logic behind the admin dashboard. Every method here runs behind admin-only security rules. */
@Service
public class AdminService {

    private static final List<String> DAY_ORDER = List.of("MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN");

    private final BookingRepository bookings;
    private final CarServiceRepository services;
    private final BusinessSettingsRepository settingsRepository;
    private final UnavailableDateRepository unavailableDates;

    public AdminService(BookingRepository bookings,
                        CarServiceRepository services,
                        BusinessSettingsRepository settingsRepository,
                        UnavailableDateRepository unavailableDates) {
        this.bookings = bookings;
        this.services = services;
        this.settingsRepository = settingsRepository;
        this.unavailableDates = unavailableDates;
    }

    // ---------- Dashboard ----------

    @Transactional(readOnly = true)
    public Dtos.DashboardStats dashboard() {
        LocalDate today = LocalDate.now(BookingService.BUSINESS_ZONE);
        List<Booking> all = bookings.findAll();

        long pending = countStatus(all, BookingStatus.PENDING);
        long confirmed = countStatus(all, BookingStatus.CONFIRMED);
        long cancelled = countStatus(all, BookingStatus.CANCELLED);
        long completed = countStatus(all, BookingStatus.COMPLETED);
        long todayCount = all.stream()
                .filter(b -> today.equals(b.getBookingDate()) && b.getStatus() != BookingStatus.CANCELLED)
                .count();

        BigDecimal totalRevenue = all.stream()
                .filter(AdminService::isRevenue)
                .map(Booking::getPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal todayRevenue = all.stream()
                .filter(b -> today.equals(b.getBookingDate()) && isRevenue(b))
                .map(Booking::getPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new Dtos.DashboardStats(all.size(), todayCount, pending, confirmed, cancelled, completed,
                totalRevenue, todayRevenue);
    }

    private static long countStatus(List<Booking> all, BookingStatus status) {
        return all.stream().filter(b -> b.getStatus() == status).count();
    }

    /** Confirmed and completed bookings count as revenue. */
    private static boolean isRevenue(Booking b) {
        return b.getStatus() == BookingStatus.CONFIRMED || b.getStatus() == BookingStatus.COMPLETED;
    }

    // ---------- Bookings ----------

    @Transactional(readOnly = true)
    public List<Dtos.AdminBookingResponse> listBookings(BookingStatus status, LocalDate date, String query) {
        String needle = query == null ? "" : query.trim().toLowerCase(Locale.ROOT);
        return bookings.findAllByOrderByBookingDateDescStartTimeDesc().stream()
                .filter(b -> status == null || b.getStatus() == status)
                .filter(b -> date == null || date.equals(b.getBookingDate()))
                .filter(b -> needle.isEmpty() || matches(b, needle))
                .map(AdminService::toAdminResponse)
                .toList();
    }

    @Transactional
    public Dtos.AdminBookingResponse updateStatus(Long id, BookingStatus status) {
        Booking booking = bookings.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Booking not found."));
        booking.setStatus(status);
        return toAdminResponse(booking);
    }

    private static boolean matches(Booking b, String needle) {
        return contains(b.getBookingCode(), needle)
                || contains(b.getCustomer().getFullName(), needle)
                || contains(b.getCustomer().getMobile(), needle)
                || contains(b.getVehicle().getRegistrationNumber(), needle);
    }

    private static boolean contains(String value, String needle) {
        return value != null && value.toLowerCase(Locale.ROOT).contains(needle);
    }

    static Dtos.AdminBookingResponse toAdminResponse(Booking b) {
        return new Dtos.AdminBookingResponse(
                b.getId(),
                b.getBookingCode(),
                b.getCustomer().getFullName(),
                b.getCustomer().getMobile(),
                b.getCustomer().getWhatsappNumber(),
                b.getVehicle().getVehicleType(),
                b.getVehicle().getModel(),
                b.getVehicle().getRegistrationNumber(),
                b.getServiceName(),
                b.getBookingDate(),
                b.getStartTime(),
                b.getEndTime(),
                b.getPrice(),
                b.getStatus(),
                b.getInstructions(),
                b.getCreatedAt());
    }

    // ---------- Services and prices ----------

    @Transactional(readOnly = true)
    public List<Dtos.CarServiceDto> listServices() {
        return services.findAllByOrderByIdAsc().stream().map(CarServiceMapper::toDto).toList();
    }

    @Transactional
    public Dtos.CarServiceDto updateService(Long id, Dtos.ServiceUpdate req) {
        CarService s = services.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Service not found."));
        s.setName(req.name().trim());
        s.setDescription(req.description() == null ? "" : req.description().trim());
        s.setImageUrl(req.imageUrl() == null || req.imageUrl().isBlank() ? null : req.imageUrl().trim());
        s.setPriceInr(req.priceInr());
        s.setDurationMinutes(req.durationMinutes());
        s.setActive(req.active());
        return CarServiceMapper.toDto(s);
    }

    // ---------- Business settings ----------

    @Transactional(readOnly = true)
    public Dtos.SettingsRequest getSettings() {
        BusinessSettings s = loadSettings();
        return new Dtos.SettingsRequest(
                s.getBusinessName(),
                s.getWhatsappNumber(),
                s.getOpeningTime(),
                s.getClosingTime(),
                s.getSlotMinutes(),
                s.getMaxConcurrentBookings(),
                List.copyOf(BookingService.workingDayCodes(s)).stream()
                        .sorted((a, b) -> DAY_ORDER.indexOf(a) - DAY_ORDER.indexOf(b))
                        .toList(),
                s.getBreakStart(),
                s.getBreakEnd());
    }

    @Transactional
    public Dtos.SettingsRequest updateSettings(Dtos.SettingsRequest req) {
        BusinessSettings s = settingsRepository.findForUpdate()
                .orElseThrow(() -> new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Business settings are missing."));

        String whatsapp = req.whatsappNumber().replaceAll("\\D", "");
        if (whatsapp.length() < 10 || whatsapp.length() > 15) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "WhatsApp number must include the country code, for example 919876543210.");
        }
        if (!req.openingTime().isBefore(req.closingTime())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Opening time must be before closing time.");
        }
        if ((req.breakStart() == null) != (req.breakEnd() == null)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Set both break start and break end, or neither.");
        }
        if (req.breakStart() != null) {
            if (!req.breakStart().isBefore(req.breakEnd())
                    || req.breakStart().isBefore(req.openingTime())
                    || req.breakEnd().isAfter(req.closingTime())) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "The break must fall inside opening hours.");
            }
        }
        List<String> days = normalizeDays(req.workingDays());
        if (days.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Select at least one working day.");
        }

        s.setBusinessName(req.businessName().trim());
        s.setWhatsappNumber(whatsapp);
        s.setOpeningTime(req.openingTime());
        s.setClosingTime(req.closingTime());
        s.setSlotMinutes(req.slotMinutes());
        s.setMaxConcurrentBookings(req.maxConcurrentBookings());
        s.setWorkingDays(String.join(",", days));
        s.setBreakStart(req.breakStart());
        s.setBreakEnd(req.breakEnd());

        return getSettingsFrom(s);
    }

    private Dtos.SettingsRequest getSettingsFrom(BusinessSettings s) {
        return new Dtos.SettingsRequest(s.getBusinessName(), s.getWhatsappNumber(), s.getOpeningTime(),
                s.getClosingTime(), s.getSlotMinutes(), s.getMaxConcurrentBookings(),
                normalizeDays(Arrays.asList(s.getWorkingDays().split(","))), s.getBreakStart(), s.getBreakEnd());
    }

    private static List<String> normalizeDays(List<String> input) {
        List<String> upper = new ArrayList<>();
        for (String raw : input) {
            String code = raw.trim().toUpperCase(Locale.ROOT);
            if (!DAY_ORDER.contains(code)) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Unknown working day: " + raw);
            }
            if (!upper.contains(code)) {
                upper.add(code);
            }
        }
        upper.sort((a, b) -> DAY_ORDER.indexOf(a) - DAY_ORDER.indexOf(b));
        return upper;
    }

    private BusinessSettings loadSettings() {
        return settingsRepository.findById(BusinessSettings.SINGLETON_ID)
                .orElseThrow(() -> new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Business settings are missing."));
    }

    // ---------- Unavailable dates and holidays ----------

    @Transactional(readOnly = true)
    public List<Dtos.UnavailableDateResponse> listUnavailableDates() {
        return unavailableDates.findAllByOrderByDateAsc().stream()
                .map(d -> new Dtos.UnavailableDateResponse(d.getId(), d.getDate(), d.getReason()))
                .toList();
    }

    @Transactional
    public Dtos.UnavailableDateResponse addUnavailableDate(Dtos.UnavailableDateRequest req) {
        if (unavailableDates.existsByDate(req.date())) {
            throw new ApiException(HttpStatus.CONFLICT, "That date is already marked unavailable.");
        }
        UnavailableDate d = new UnavailableDate();
        d.setDate(req.date());
        d.setReason(req.reason() == null || req.reason().isBlank() ? null : req.reason().trim());
        UnavailableDate saved = unavailableDates.save(d);
        return new Dtos.UnavailableDateResponse(saved.getId(), saved.getDate(), saved.getReason());
    }

    @Transactional
    public void deleteUnavailableDate(Long id) {
        if (!unavailableDates.existsById(id)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Unavailable date not found.");
        }
        unavailableDates.deleteById(id);
    }
}
