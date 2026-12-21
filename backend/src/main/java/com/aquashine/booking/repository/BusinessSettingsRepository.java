package com.aquashine.booking.repository;

import com.aquashine.booking.domain.BusinessSettings;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;

public interface BusinessSettingsRepository extends JpaRepository<BusinessSettings, Long> {

    /**
     * Locks the single settings row (SELECT ... FOR UPDATE). Every booking write
     * takes this lock first, so two customers can never book the same capacity
     * at the same moment.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select s from BusinessSettings s where s.id = 1L")
    Optional<BusinessSettings> findForUpdate();
}
