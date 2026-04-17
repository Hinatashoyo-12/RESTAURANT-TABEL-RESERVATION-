package com.reservation.backend.config;

import com.reservation.backend.model.*;
import com.reservation.backend.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final RestaurantRepository restaurantRepository;
    private final TableRepository tableRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository,
                           RestaurantRepository restaurantRepository, TableRepository tableRepository,
                           PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.restaurantRepository = restaurantRepository;
        this.tableRepository = tableRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) throws Exception {
        // Seed Admin User
        if (userRepository.findByEmail("admin@example.com").isEmpty()) {
            User admin = new User();
            admin.setName("System Admin");
            admin.setEmail("admin@example.com");
            admin.setPassword(passwordEncoder.encode("admin"));
            admin.setRole(Role.ADMIN);
            userRepository.save(admin);
        }

        // Seed Customer User
        if (userRepository.findByEmail("user@example.com").isEmpty()) {
            User user = new User();
            user.setName("John Doe");
            user.setEmail("user@example.com");
            user.setPassword(passwordEncoder.encode("user"));
            user.setRole(Role.CUSTOMER);
            userRepository.save(user);
        }

        // Seed some Restaurants
        if (restaurantRepository.count() == 0) {
            Restaurant r1 = new Restaurant();
            r1.setName("The Golden Spoon");
            r1.setLocation("Manhattan, NY");
            r1.setDescription("Fine dining experience with a touch of elegance.");
            restaurantRepository.save(r1);

            Restaurant r2 = new Restaurant();
            r2.setName("Le Bistro");
            r2.setLocation("Paris, France");
            r2.setDescription("Authentic French cuisine in the heart of the city.");
            restaurantRepository.save(r2);

            Restaurant r3 = new Restaurant();
            r3.setName("Sakura Sushi");
            r3.setLocation("Tokyo, Japan");
            r3.setDescription("Fresh sushi and traditional Japanese hospitality.");
            restaurantRepository.save(r3);

            // Seed Tables for R1
            for (int i = 1; i <= 5; i++) {
                TableEntity table = new TableEntity();
                table.setRestaurant(r1);
                table.setTableNumber(i);
                table.setCapacity(2 + (i % 3) * 2); // 2, 4, 6
                tableRepository.save(table);
            }
        }
    }
}
