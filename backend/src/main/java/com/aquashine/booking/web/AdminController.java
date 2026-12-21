package com.aquashine.booking.web;

import com.aquashine.booking.domain.BookingStatus;
import com.aquashine.booking.dto.Dtos;
import com.aquashine.booking.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/** Admin-only endpoints. SecurityConfig requires the ADMIN role for every path under /api/admin. */
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/me")
    public Map<String, String> me(Authentication authentication) {
        return Map.of("username", authentication.getName());
    }

    @GetMapping("/dashboard")
    public Dtos.DashboardStats dashboard() {
        return adminService.dashboard();
    }

    @GetMapping("/bookings")
    public List<Dtos.AdminBookingResponse> bookings(
            @RequestParam(required = false) BookingStatus status,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) String q) {
        return adminService.listBookings(status, date, q);
    }

    @PatchMapping("/bookings/{id}/status")
    public Dtos.AdminBookingResponse updateStatus(@PathVariable Long id,
                                                  @Valid @RequestBody Dtos.StatusUpdate body) {
        return adminService.updateStatus(id, body.status());
    }

    @GetMapping("/services")
    public List<Dtos.CarServiceDto> services() {
        return adminService.listServices();
    }

    @PutMapping("/services/{id}")
    public Dtos.CarServiceDto updateService(@PathVariable Long id, @Valid @RequestBody Dtos.ServiceUpdate body) {
        return adminService.updateService(id, body);
    }

    @GetMapping("/settings")
    public Dtos.SettingsRequest settings() {
        return adminService.getSettings();
    }

    @PutMapping("/settings")
    public Dtos.SettingsRequest updateSettings(@Valid @RequestBody Dtos.SettingsRequest body) {
        return adminService.updateSettings(body);
    }

    @GetMapping("/unavailable-dates")
    public List<Dtos.UnavailableDateResponse> unavailableDates() {
        return adminService.listUnavailableDates();
    }

    @PostMapping("/unavailable-dates")
    @ResponseStatus(HttpStatus.CREATED)
    public Dtos.UnavailableDateResponse addUnavailableDate(@Valid @RequestBody Dtos.UnavailableDateRequest body) {
        return adminService.addUnavailableDate(body);
    }

    @DeleteMapping("/unavailable-dates/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteUnavailableDate(@PathVariable Long id) {
        adminService.deleteUnavailableDate(id);
    }
}
