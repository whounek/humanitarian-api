package com.volunteer.humanitarianapi.services;

import com.volunteer.humanitarianapi.dto.WarehouseCreateDto;
import com.volunteer.humanitarianapi.models.Inventory;
import com.volunteer.humanitarianapi.models.Resource;
import com.volunteer.humanitarianapi.models.Warehouse;
import com.volunteer.humanitarianapi.repositories.InventoryRepository;
import com.volunteer.humanitarianapi.repositories.ResourceRepository;
import com.volunteer.humanitarianapi.repositories.WarehouseRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class WarehouseService {
    private final WarehouseRepository warehouseRepository;
    private final InventoryRepository inventoryRepository;
    private final ResourceRepository resourceRepository;

    public WarehouseService(WarehouseRepository warehouseRepository, InventoryRepository inventoryRepository, ResourceRepository resourceRepository) {
        this.warehouseRepository = warehouseRepository;
        this.inventoryRepository = inventoryRepository;
        this.resourceRepository = resourceRepository;
    }
    public List<Warehouse> getAllWarehouses() {
        return warehouseRepository.findAll();
    }

    public Warehouse getWarehouseById(Long id) {
        return warehouseRepository.findById(id).orElseThrow(() -> new RuntimeException("Склад не найден"));
    }

    public Warehouse createWarehouse(WarehouseCreateDto dto) {
        Warehouse warehouse = new Warehouse();
        warehouse.setName(dto.getName());
        warehouse.setRegion(dto.getRegion());
        warehouse.setAddress(dto.getAddress());
        warehouse.setCapacityM3(dto.getCapacityM3());

        return warehouseRepository.save(warehouse);
    }

    public void deleteWarehouse(Long id) {
        warehouseRepository.deleteById(id);
    }

    public List<Inventory> getInventoryByWarehouse(Long warehouseId) {
        return inventoryRepository.findByWarehouseId(warehouseId).stream()
                .filter(inv -> inv.getQuantity().compareTo(BigDecimal.ZERO) > 0)
                .collect(Collectors.toList());
    }

    public Inventory addInventory(Long warehouseId, Long resourceId, Inventory inventoryData) {
        Warehouse warehouse = getWarehouseById(warehouseId);
        Resource resource = resourceRepository.findById(resourceId)
                .orElseThrow(() -> new RuntimeException("Ресурс не найден"));

        inventoryData.setWarehouse(warehouse);
        inventoryData.setResource(resource);
        return inventoryRepository.save(inventoryData);
    }

    public void removeInventory(Long inventoryId) {
        inventoryRepository.deleteById(inventoryId);
    }
}