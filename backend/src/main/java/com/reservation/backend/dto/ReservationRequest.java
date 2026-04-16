package com.reservation.backend.dto;

import lombok.Data;

import java.time.LocalDate;
import java.time.LocalTime;

@Data
public class ReservationRequest {
    private Long tableId;
    private LocalDate date;
    private LocalTime time;
}
