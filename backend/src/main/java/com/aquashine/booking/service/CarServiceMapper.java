package com.aquashine.booking.service;

import com.aquashine.booking.domain.CarService;
import com.aquashine.booking.dto.Dtos;

final class CarServiceMapper {

    private CarServiceMapper() {
    }

    static Dtos.CarServiceDto toDto(CarService s) {
        return new Dtos.CarServiceDto(
                s.getId(),
                s.getName(),
                s.getDescription(),
                s.getImageUrl(),
                s.getPriceInr(),
                s.getDurationMinutes(),
                s.isActive());
    }
}
