package com.reservation.backend.controller;

import com.reservation.backend.model.Payment;
import com.reservation.backend.model.Reservation;
import com.reservation.backend.repository.PaymentRepository;
import com.reservation.backend.service.ReservationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final ReservationService reservationService;
    private final PaymentRepository paymentRepository;

    public PaymentController(ReservationService reservationService, PaymentRepository paymentRepository) {
        this.reservationService = reservationService;
        this.paymentRepository = paymentRepository;
    }

    @PostMapping("/confirm")
    public ResponseEntity<?> confirmPayment(@RequestBody Map<String, Object> paymentData) {
        try {
            Long reservationId = Long.valueOf(paymentData.get("reservationId").toString());
            Double amount = Double.valueOf(paymentData.get("amount").toString());
            
            // Confirm the reservation in the service
            Reservation reservation = reservationService.confirmPayment(reservationId);
            
            // Create a payment record
            Payment payment = new Payment();
            payment.setReservation(reservation);
            payment.setAmount(amount);
            payment.setPaymentStatus("SUCCESS");
            payment.setTransactionId("TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
            payment.setPaymentDate(LocalDateTime.now());
            
            paymentRepository.save(payment);
            
            return ResponseEntity.ok(Map.of(
                "message", "Payment confirmed successfully",
                "transactionId", payment.getTransactionId(),
                "status", "SUCCESS"
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
