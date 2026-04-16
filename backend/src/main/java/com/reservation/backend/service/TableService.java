package com.reservation.backend.service;

import com.reservation.backend.model.Restaurant;
import com.reservation.backend.model.TableEntity;
import com.reservation.backend.repository.RestaurantRepository;
import com.reservation.backend.repository.TableRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TableService {

    private final TableRepository tableRepository;
    private final RestaurantRepository restaurantRepository;

    public List<TableEntity> getTablesByRestaurant(Long restaurantId) {
        return tableRepository.findByRestaurantId(restaurantId);
    }

    public TableEntity addTable(Long restaurantId, TableEntity tableEntity) {
        Restaurant restaurant = restaurantRepository.findById(restaurantId)
                .orElseThrow(() -> new RuntimeException("Restaurant not found"));
        tableEntity.setRestaurant(restaurant);
        return tableRepository.save(tableEntity);
    }

    public void deleteTable(Long id) {
        tableRepository.deleteById(id);
    }
}
