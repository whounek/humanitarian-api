package com.volunteer.humanitarianapi.repositories;

import com.volunteer.humanitarianapi.models.Warehouse;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface WarehouseRepository extends JpaRepository<Warehouse, Long> {
    List<Warehouse> findByRegion(String region);
}