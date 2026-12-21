package com.aquashine.booking.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalTime;

/** Single-row table (id = 1) holding all business-wide configuration. */
@Entity
@Table(name = "business_settings")
@Getter
@Setter
@NoArgsConstructor
public class BusinessSettings {

    public static final long SINGLETON_ID = 1L;

    /** Placeholder WhatsApp number. Replace it in the admin dashboard before going live. */
    public static final String PLACEHOLDER_WHATSAPP = "910000000000";

    @Id
    private Long id;

    @Column(nullable = false, length = 100)
    private String businessName;

    @Column(nullable = false, length = 15)
    private String whatsappNumber;

    @Column(nullable = false)
    private LocalTime openingTime;

    @Column(nullable = false)
    private LocalTime closingTime;

    @Column(nullable = false)
    private int slotMinutes;

    /** How many bookings may overlap at the same moment (for example, 2 bays). */
    @Column(nullable = false)
    private int maxConcurrentBookings;

    /** Comma-separated day codes, e.g. "MON,TUE,WED,THU,FRI,SAT,SUN". */
    @Column(nullable = false, length = 60)
    private String workingDays;

    private LocalTime breakStart;

    private LocalTime breakEnd;
}
