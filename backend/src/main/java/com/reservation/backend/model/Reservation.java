package com.reservation.backend.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalTime;

@Entity
@Table(name = "reservations")
public class Reservation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", nullable = false)
    @JsonIgnoreProperties({"password", "authorities", "accountNonExpired", "accountNonLocked", "credentialsNonExpired", "enabled"})
    private User user;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "table_id", nullable = false)
    private TableEntity table;

    @Column(nullable = false)
    private LocalDate date;

    @Column(nullable = false)
    private LocalTime time;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ReservationStatus status;

    @OneToOne(mappedBy = "reservation", cascade = CascadeType.ALL, fetch = FetchType.EAGER)
    private Payment payment;

    public Reservation() {}

    public Reservation(Long id, User user, TableEntity table, LocalDate date, LocalTime time, ReservationStatus status) {
        this.id = id;
        this.user = user;
        this.table = table;
        this.date = date;
        this.time = time;
        this.status = status;
    }

    public static ReservationBuilder builder() {
        return new ReservationBuilder();
    }

    public static class ReservationBuilder {
        private Long id;
        private User user;
        private TableEntity table;
        private LocalDate date;
        private LocalTime time;
        private ReservationStatus status;

        public ReservationBuilder id(Long id) { this.id = id; return this; }
        public ReservationBuilder user(User user) { this.user = user; return this; }
        public ReservationBuilder table(TableEntity table) { this.table = table; return this; }
        public ReservationBuilder date(LocalDate date) { this.date = date; return this; }
        public ReservationBuilder time(LocalTime time) { this.time = time; return this; }
        public ReservationBuilder status(ReservationStatus status) { this.status = status; return this; }
        public Reservation build() { return new Reservation(id, user, table, date, time, status); }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public TableEntity getTable() { return table; }
    public void setTable(TableEntity table) { this.table = table; }
    public LocalDate getDate() { return date; }
    public void setDate(LocalDate date) { this.date = date; }
    public LocalTime getTime() { return time; }
    public void setTime(LocalTime time) { this.time = time; }
    public ReservationStatus getStatus() { return status; }
    public void setStatus(ReservationStatus status) { this.status = status; }
    public Payment getPayment() { return payment; }
    public void setPayment(Payment payment) { this.payment = payment; }
}
