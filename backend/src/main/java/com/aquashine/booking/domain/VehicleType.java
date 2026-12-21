package com.aquashine.booking.domain;

import java.math.BigDecimal;
import java.math.RoundingMode;

/**
 * Vehicle categories and their price multiplier on top of the base service price.
 * The multiplier is applied on the server; the frontend shows the same numbers.
 */
public enum VehicleType {
    HATCHBACK("Hatchback", "1.00"),
    SEDAN("Sedan", "1.10"),
    SUV("SUV", "1.25"),
    LUXURY("Luxury Car", "1.50");

    private final String label;
    private final BigDecimal priceMultiplier;

    VehicleType(String label, String priceMultiplier) {
        this.label = label;
        this.priceMultiplier = new BigDecimal(priceMultiplier);
    }

    public String getLabel() {
        return label;
    }

    public BigDecimal getPriceMultiplier() {
        return priceMultiplier;
    }

    /** Final price in whole rupees for a given base price. */
    public BigDecimal priceFor(BigDecimal basePrice) {
        return basePrice.multiply(priceMultiplier).setScale(0, RoundingMode.HALF_UP);
    }
}
