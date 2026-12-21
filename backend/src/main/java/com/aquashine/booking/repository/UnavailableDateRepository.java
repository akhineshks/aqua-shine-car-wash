package com.aquashine.booking.repository;

import com.aquashine.booking.domain.UnavailableDate;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface UnavailableDateRepository extends JpaRepository<UnavailableDate, Long> {
    boolean existsByDate(LocalDate date);

    List<UnavailableDate> findAllByOrderByDateAsc();
}
