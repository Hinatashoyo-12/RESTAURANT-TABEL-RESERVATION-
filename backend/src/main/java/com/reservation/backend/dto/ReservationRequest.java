package com.reservation.backend.dto;

import java.time.LocalDate;
import java.time.LocalTime;

public class ReservationRequest {
    private Long tableId;
    private LocalDate date;
    private LocalTime time;

    public ReservationRequest() {}

    public ReservationRequest(Long tableId, LocalDate date, LocalTime time) {
        this.tableId = tableId;
        this.date = date;
        this.time = time;
    }

    public Long getTableId() { return tableId; }
    public void setTableId(Long tableId) { this.tableId = tableId; }
    public LocalDate getDate() { return date; }
    public void setDate(LocalDate date) { this.date = date; }
    public LocalTime getTime() { return time; }
    public void setTime(LocalTime time) { this.time = time; }
}
