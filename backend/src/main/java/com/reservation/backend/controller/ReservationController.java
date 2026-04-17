package com.reservation.backend.controller;

import com.reservation.backend.dto.ReservationRequest;
import com.reservation.backend.model.Reservation;
import com.reservation.backend.model.ReservationStatus;
import com.reservation.backend.model.User;
import com.reservation.backend.service.ReservationService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reservations")
public class ReservationController {

    private final ReservationService reservationService;

    public ReservationController(ReservationService reservationService) {
        this.reservationService = reservationService;
    }

    @PostMapping
    public ResponseEntity<Reservation> createReservation(
            @AuthenticationPrincipal User user,
            @RequestBody ReservationRequest request) {
        return ResponseEntity.ok(reservationService.createReservation(user.getId(), request));
    }

    @GetMapping("/user")
    public ResponseEntity<List<Reservation>> getUserReservations(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(reservationService.getUserReservations(user.getId()));
    }

    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Reservation>> getAllReservations() {
        return ResponseEntity.ok(reservationService.getAllReservations());
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Reservation> changeStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> statusMap) {
        ReservationStatus status = ReservationStatus.valueOf(statusMap.get("status").toUpperCase());
        return ResponseEntity.ok(reservationService.changeStatus(id, status));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> cancelReservation(
            @PathVariable Long id,
            @AuthenticationPrincipal User user) {
        reservationService.cancelReservation(id, user.getId());
        return ResponseEntity.noContent().build();
    }
}
