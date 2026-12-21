package com.aquashine.booking.dto;

import com.aquashine.booking.domain.BookingStatus;
import com.aquashine.booking.domain.VehicleType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

/** Request and response shapes for the REST API. Entities are never sent directly. */
public final class Dtos {

    private Dtos() {
    }

    // ---------- Public ----------

    public record CarServiceDto(Long id, String name, String description, String imageUrl,
                                BigDecimal priceInr, int durationMinutes, boolean active) {
    }

    public record VehicleTypeOption(String code, String label, BigDecimal priceMultiplier) {
    }

    public record BookingOptions(String businessName, String whatsappNumber, boolean whatsappIsPlaceholder,
                                 LocalTime openingTime, LocalTime closingTime, int slotMinutes,
                                 List<String> workingDays, List<VehicleTypeOption> vehicleTypes) {
    }

    public record Availability(LocalDate date, List<String> slots) {
    }

    public record BookingRequest(
            @NotNull Long serviceId,
            @NotNull VehicleType vehicleType,
            @NotBlank @Size(max = 60) String vehicleModel,
            @NotBlank @Size(max = 20) String registrationNumber,
            @NotBlank @Size(min = 2, max = 80) String customerName,
            @NotBlank @Pattern(regexp = "^[6-9]\\d{9}$", message = "Enter a valid 10-digit mobile number") String mobile,
            @NotBlank @Pattern(regexp = "^[6-9]\\d{9}$", message = "Enter a valid 10-digit WhatsApp number") String whatsappNumber,
            @NotNull LocalDate bookingDate,
            @NotNull LocalTime startTime,
            @Size(max = 500) String instructions
    ) {
    }

    /** Returned to the customer right after booking. */
    public record BookingResponse(String bookingCode, String customerName, String mobile,
                                  VehicleType vehicleType, String vehicleModel, String registrationNumber,
                                  String serviceName, LocalDate bookingDate, LocalTime startTime,
                                  LocalTime endTime, BigDecimal price, BookingStatus status,
                                  String instructions) {
    }

    // ---------- Admin ----------

    public record AdminBookingResponse(Long id, String bookingCode, String customerName, String mobile,
                                       String whatsappNumber, VehicleType vehicleType, String vehicleModel,
                                       String registrationNumber, String serviceName, LocalDate bookingDate,
                                       LocalTime startTime, LocalTime endTime, BigDecimal price,
                                       BookingStatus status, String instructions, Instant createdAt) {
    }

    public record StatusUpdate(@NotNull BookingStatus status) {
    }

    public record DashboardStats(long totalBookings, long todayBookings, long pendingBookings,
                                 long confirmedBookings, long cancelledBookings, long completedBookings,
                                 BigDecimal totalRevenue, BigDecimal todayRevenue) {
    }

    public record ServiceUpdate(
            @NotBlank @Size(max = 100) String name,
            @Size(max = 1000) String description,
            @Size(max = 255) String imageUrl,
            @NotNull @DecimalMin(value = "0.00") BigDecimal priceInr,
            @Min(15) @Max(600) int durationMinutes,
            boolean active
    ) {
    }

    public record SettingsRequest(
            @NotBlank @Size(max = 100) String businessName,
            @NotBlank @Size(max = 25) String whatsappNumber,
            @NotNull LocalTime openingTime,
            @NotNull LocalTime closingTime,
            @Min(5) @Max(240) int slotMinutes,
            @Min(1) @Max(50) int maxConcurrentBookings,
            @NotNull List<String> workingDays,
            LocalTime breakStart,
            LocalTime breakEnd
    ) {
    }

    public record UnavailableDateRequest(@NotNull LocalDate date, @Size(max = 120) String reason) {
    }

    public record UnavailableDateResponse(Long id, LocalDate date, String reason) {
    }
}
