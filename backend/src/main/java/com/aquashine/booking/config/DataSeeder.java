package com.aquashine.booking.config;

import com.aquashine.booking.domain.AdminUser;
import com.aquashine.booking.domain.BusinessSettings;
import com.aquashine.booking.domain.CarService;
import com.aquashine.booking.repository.AdminUserRepository;
import com.aquashine.booking.repository.BusinessSettingsRepository;
import com.aquashine.booking.repository.CarServiceRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalTime;

/**
 * First-run setup: default business settings, starter services with PLACEHOLDER
 * prices, and the first admin account (taken from environment variables).
 * Existing data is never overwritten.
 */
@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final BusinessSettingsRepository settingsRepository;
    private final CarServiceRepository services;
    private final AdminUserRepository admins;
    private final PasswordEncoder passwordEncoder;
    private final String adminUsername;
    private final String adminPassword;

    public DataSeeder(BusinessSettingsRepository settingsRepository,
                      CarServiceRepository services,
                      AdminUserRepository admins,
                      PasswordEncoder passwordEncoder,
                      @Value("${app.admin.username:}") String adminUsername,
                      @Value("${app.admin.password:}") String adminPassword) {
        this.settingsRepository = settingsRepository;
        this.services = services;
        this.admins = admins;
        this.passwordEncoder = passwordEncoder;
        this.adminUsername = adminUsername;
        this.adminPassword = adminPassword;
    }

    @Override
    public void run(String... args) {
        seedSettings();
        seedServices();
        seedAdmin();
    }

    private void seedSettings() {
        if (settingsRepository.existsById(BusinessSettings.SINGLETON_ID)) {
            return;
        }
        BusinessSettings s = new BusinessSettings();
        s.setId(BusinessSettings.SINGLETON_ID);
        s.setBusinessName("Aqua Shine Car Wash");
        s.setWhatsappNumber(BusinessSettings.PLACEHOLDER_WHATSAPP);
        s.setOpeningTime(LocalTime.of(9, 0));
        s.setClosingTime(LocalTime.of(20, 0));
        s.setSlotMinutes(30);
        s.setMaxConcurrentBookings(1);
        s.setWorkingDays("MON,TUE,WED,THU,FRI,SAT,SUN");
        settingsRepository.save(s);
        log.info("Created default business settings. Replace the placeholder WhatsApp number in the admin dashboard.");
    }

    private void seedServices() {
        if (services.count() > 0) {
            return;
        }
        // PLACEHOLDER prices. Edit them in the admin dashboard.
        save("Basic Exterior Wash", "Foam pre-wash, hand wash and dry of body panels, wheels and glass.", "399", 30, "/images/services/basic-exterior.jpg");
        save("Interior Cleaning", "Vacuuming, dashboard and door-panel cleaning, and interior glass polish.", "699", 60, "/images/services/interior-cleaning.jpg");
        save("Complete Car Wash", "Exterior wash plus a full interior clean in one visit.", "999", 90, "/images/services/complete-wash.jpg");
        save("Premium Interior and Exterior Detailing", "Clay bar treatment, machine polish, interior steam clean and leather conditioning.", "2999", 180, "/images/services/premium-detailing.jpg");
        save("Ceramic Coating", "Multi-layer ceramic protection for paint gloss and long-lasting water repellency.", "14999", 300, "/images/services/ceramic-coating.jpg");
        log.info("Created 5 starter services with placeholder prices.");
    }

    private void save(String name, String description, String price, int minutes, String imageUrl) {
        CarService s = new CarService();
        s.setName(name);
        s.setDescription(description);
        s.setPriceInr(new BigDecimal(price));
        s.setDurationMinutes(minutes);
        s.setImageUrl(imageUrl);
        s.setActive(true);
        services.save(s);
    }

    private void seedAdmin() {
        if (admins.count() > 0) {
            return;
        }
        if (adminUsername.isBlank() || adminPassword.isBlank()) {
            log.warn("No admin account exists. Set ADMIN_USERNAME and ADMIN_PASSWORD, then restart the server.");
            return;
        }
        if (adminPassword.length() < 12) {
            throw new IllegalStateException("ADMIN_PASSWORD must be at least 12 characters long.");
        }
        admins.save(new AdminUser(adminUsername.trim(), passwordEncoder.encode(adminPassword)));
        log.info("Created the initial admin account '{}'.", adminUsername.trim());
    }
}
