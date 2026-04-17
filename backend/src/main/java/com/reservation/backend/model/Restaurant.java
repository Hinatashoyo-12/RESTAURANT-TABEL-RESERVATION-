package com.reservation.backend.model;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "restaurants")
public class Restaurant {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String location;

    @Column(columnDefinition = "TEXT")
    private String description;

    @OneToMany(mappedBy = "restaurant", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<TableEntity> tables = new ArrayList<>();

    public Restaurant() {}

    public Restaurant(Long id, String name, String location, String description, List<TableEntity> tables) {
        this.id = id;
        this.name = name;
        this.location = location;
        this.description = description;
        this.tables = tables != null ? tables : new ArrayList<>();
    }

    public static RestaurantBuilder builder() {
        return new RestaurantBuilder();
    }

    public static class RestaurantBuilder {
        private Long id;
        private String name;
        private String location;
        private String description;
        private List<TableEntity> tables;

        public RestaurantBuilder id(Long id) { this.id = id; return this; }
        public RestaurantBuilder name(String name) { this.name = name; return this; }
        public RestaurantBuilder location(String location) { this.location = location; return this; }
        public RestaurantBuilder description(String description) { this.description = description; return this; }
        public RestaurantBuilder tables(List<TableEntity> tables) { this.tables = tables; return this; }
        public Restaurant build() { return new Restaurant(id, name, location, description, tables); }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public List<TableEntity> getTables() { return tables; }
    public void setTables(List<TableEntity> tables) { this.tables = tables; }
}
