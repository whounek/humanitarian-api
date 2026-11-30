package com.volunteer.humanitarianapi.services;

import com.volunteer.humanitarianapi.models.*;
import com.volunteer.humanitarianapi.repositories.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Service
public class WorkflowService {

    private final AidRequestRepository aidRequestRepository;
    private final StatusRepository statusRepository;
    private final InventoryRepository inventoryRepository;
    private final ActionLogService actionLogService;
    private final WarehouseRepository warehouseRepository;

    public WorkflowService(AidRequestRepository aidRequestRepository, StatusRepository statusRepository, InventoryRepository inventoryRepository, ActionLogService actionLogService, WarehouseRepository warehouseRepository) {
        this.aidRequestRepository = aidRequestRepository;
        this.statusRepository = statusRepository;
        this.inventoryRepository = inventoryRepository;
        this.actionLogService = actionLogService;
        this.warehouseRepository = warehouseRepository;
    }

    @Transactional
    public String sendToProcessing(Long requestId, String coordinatorUsername) {
        AidRequest request = aidRequestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Заявка не найдена"));

        Status assemblyStatus = statusRepository.findById(3L)
                .orElseThrow(() -> new RuntimeException("Статус 'Сборка на складе' (ID=3) не найден"));

        request.setStatus(assemblyStatus);
        aidRequestRepository.save(request);

        actionLogService.logAction(coordinatorUsername, "Перевел заявку #" + requestId + " в статус сборки");
        return "Заявка переведена в статус 'Сборка на складе'";
    }

    @Transactional
    public String approveForShipping(Long requestId, Long warehouseId, String coordinatorUsername) {
        AidRequest request = aidRequestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Заявка не найдена"));

        if (request.getDriver() == null) {
            throw new RuntimeException("Ошибка: Нельзя отгрузить товар, заявка еще не взята водителем!");
        }

        if (request.getStatus().getId() >= 4L) {
            throw new RuntimeException("Ошибка: Заявка уже отгружена или доставлена!");
        }

        Warehouse warehouse = warehouseRepository.findById(warehouseId)
                .orElseThrow(() -> new RuntimeException("Склад не найден"));

        for (AidRequestItem item : request.getItems()) {
            BigDecimal requiredQty = item.getQuantity();

            Inventory inventory = inventoryRepository.findAll().stream()
                    .filter(inv -> inv.getWarehouse().getId().equals(warehouseId) && inv.getResource().getId().equals(item.getResource().getId()))
                    .findFirst()
                    .orElseThrow(() -> new RuntimeException("Ошибка: На складе отсутствует ресурс: " + item.getResource().getName()));

            if (inventory.getQuantity().compareTo(requiredQty) < 0) {
                throw new RuntimeException("Ошибка: Недостаточно ресурса '" + item.getResource().getName() + "'. Требуется: " + requiredQty + ", в наличии: " + inventory.getQuantity());
            }

            inventory.setQuantity(inventory.getQuantity().subtract(requiredQty));
            inventoryRepository.save(inventory);
        }

        Status shippedStatus = statusRepository.findById(4L)
                .orElseThrow(() -> new RuntimeException("Статус 'Отгружено' (ID=4) не найден"));

        request.setStatus(shippedStatus);
        aidRequestRepository.save(request);

        actionLogService.logAction(coordinatorUsername, "Оформил отгрузку заявки #" + requestId + " со склада: " + warehouse.getName());
        return "Товар успешно отгружен. Статус изменен на 'Отгружено'.";
    }
}