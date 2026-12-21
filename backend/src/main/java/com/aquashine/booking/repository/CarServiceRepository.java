package com.aquashine.booking.repository;

import com.aquashine.booking.domain.CarService;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CarServiceRepository extends JpaRepository<CarService, Long> {
    List<CarService> findAllByOrderByIdAsc();

    List<CarService> findAllByActiveTrueOrderByIdAsc();
}
