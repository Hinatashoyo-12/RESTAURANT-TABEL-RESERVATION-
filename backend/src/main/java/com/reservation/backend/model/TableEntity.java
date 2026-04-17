package com.reservation.backend.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;

@Entity
@Table(name = "tables")
public class TableEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Integer tableNumber;

    @Column(nullable = false)
    private Integer capacity;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "restaurant_id", nullable = false)
    @JsonIgnoreProperties("tables")
    private Restaurant restaurant;

    public TableEntity() {}

    public TableEntity(Long id, Integer tableNumber, Integer capacity, Restaurant restaurant) {
        this.id = id;
        this.tableNumber = tableNumber;
        this.capacity = capacity;
        this.restaurant = restaurant;
    }

    public static TableEntityBuilder builder() {
        return new TableEntityBuilder();
    }

    public static class TableEntityBuilder {
        private Long id;
        private Integer tableNumber;
        private Integer capacity;
        private Restaurant restaurant;

        public TableEntityBuilder id(Long id) { this.id = id; return this; }
        public TableEntityBuilder tableNumber(Integer tableNumber) { this.tableNumber = tableNumber; return this; }
        public TableEntityBuilder capacity(Integer capacity) { this.capacity = capacity; return this; }
        public TableEntityBuilder restaurant(Restaurant restaurant) { this.restaurant = restaurant; return this; }
        public TableEntity build() { return new TableEntity(id, tableNumber, capacity, restaurant); }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Integer getTableNumber() { return tableNumber; }
    public void setTableNumber(Integer tableNumber) { this.tableNumber = tableNumber; }
    public Integer getCapacity() { return capacity; }
    public void setCapacity(Integer capacity) { this.capacity = capacity; }
    public Restaurant getRestaurant() { return restaurant; }
    public void setRestaurant(Restaurant restaurant) { this.restaurant = restaurant; }
}
