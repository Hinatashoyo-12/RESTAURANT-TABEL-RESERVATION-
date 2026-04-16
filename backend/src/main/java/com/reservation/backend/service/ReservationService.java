package com.reservation.backend.service;

import com.reservation.backend.dto.ReservationRequest;
import com.reservation.backend.model.Reservation;
import com.reservation.backend.model.ReservationStatus;
import com.reservation.backend.model.TableEntity;
import com.reservation.backend.model.User;
import com.reservation.backend.repository.ReservationRepository;
import com.reservation.backend.repository.TableRepository;
import com.reservation.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ReservationService {

    private final ReservationRepository reservationRepository;
    private final TableRepository tableRepository;
    private final UserRepository userRepository;

    public Reservation createReservation(Long userId, ReservationRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        TableEntity table = tableRepository.findById(request.getTableId())
                .orElseThrow(() -> new RuntimeException("Table not found"));

        // Check for double booking
        List<Reservation> existingReservations = reservationRepository.findByTableIdAndDate(table.getId(), request.getDate());
        for (Reservation res : existingReservations) {
            if (res.getStatus() == ReservationStatus.APPROVED || res.getStatus() == ReservationStatus.PENDING) {
                // Simplified logic: Assume table is booked for 2 hours
                if (Math.abs(res.getTime().toSecondOfDay() - request.getTime().toSecondOfDay()) < 7200) {
                    throw new RuntimeException("Table is already booked during this time slot.");
                }
            }
        }

        Reservation reservation = Reservation.builder()
                .user(user)
                .table(table)
                .date(request.getDate())
                .time(request.getTime())
                .status(ReservationStatus.PENDING)
                .build();

        return reservationRepository.save(reservation);
    }

    public List<Reservation> getUserReservations(Long userId) {
        return reservationRepository.findByUserId(userId);
    }

    public List<Reservation> getAllReservations() {
        return reservationRepository.findAll();
    }

    public Reservation changeStatus(Long id, ReservationStatus status) {
        Reservation reservation = reservationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Reservation not found"));
        reservation.setStatus(status);
        return reservationRepository.save(reservation);
    }

    public void cancelReservation(Long id, Long userId) {
        Reservation reservation = reservationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Reservation not found"));
        if (!reservation.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }
        reservation.setStatus(ReservationStatus.CANCELLED);
        reservationRepository.save(reservation);
    }
}
