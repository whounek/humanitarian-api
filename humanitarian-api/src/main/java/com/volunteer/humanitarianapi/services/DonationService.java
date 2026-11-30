package com.volunteer.humanitarianapi.services;

import com.volunteer.humanitarianapi.models.*;
import com.volunteer.humanitarianapi.repositories.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class DonationService {

    private final DonationRepository donationRepository;
    private final UserRepository userRepository;
    private final ResourceRepository resourceRepository;
    private final StatusRepository statusRepository;
    private final WarehouseRepository warehouseRepository;
    private final InventoryRepository inventoryRepository;
    private final ActionLogService actionLogService;

    public DonationService(DonationRepository donationRepository, UserRepository userRepository, ResourceRepository resourceRepository, StatusRepository statusRepository, WarehouseRepository warehouseRepository, InventoryRepository inventoryRepository, ActionLogService actionLogService) {
        this.donationRepository = donationRepository;
        this.userRepository = userRepository;
        this.resourceRepository = resourceRepository;
        this.statusRepository = statusRepository;
        this.warehouseRepository = warehouseRepository;
        this.inventoryRepository = inventoryRepository;
        this.actionLogService = actionLogService;
    }

    public List<Donation> getAllDonations() {
        return donationRepository.findAll();
    }

    @Transactional
    public Donation createDonation(String username, Long resourceId, BigDecimal quantity) {
        User author = userRepository.findByUsername(username).orElseThrow();
        Resource resource = resourceRepository.findById(resourceId).orElseThrow();
        Status status = statusRepository.findById(1L).orElseThrow();

        Donation donation = new Donation();
        donation.setAuthor(author);
        donation.setResource(resource);
        donation.setQuantity(quantity);
        donation.setStatus(status);

        actionLogService.logAction(username, "Предложил помощь платформе: " + resource.getName() + " (" + quantity + " ед.)");
        return donationRepository.save(donation);
    }

    @Transactional
    public Donation acceptDonation(Long donationId, Long warehouseId, String adminName) {
        Donation donation = donationRepository.findById(donationId).orElseThrow();
        Warehouse warehouse = warehouseRepository.findById(warehouseId).orElseThrow();

        if (donation.getStatus() != null && donation.getStatus().getId() == 5L) {
            throw new RuntimeException("Ошибка: Это предложение помощи уже было принято на склад ранее!");
        }

        Status acceptedStatus = statusRepository.findById(5L)
                .orElseThrow(() -> new RuntimeException("Статус не найден в БД"));

        donation.setWarehouse(warehouse);
        donation.setStatus(acceptedStatus);

        Inventory inventory = inventoryRepository.findAll().stream()
                .filter(inv -> inv.getWarehouse().getId().equals(warehouseId) && inv.getResource().getId().equals(donation.getResource().getId()))
                .findFirst()
                .orElse(null);

        if (inventory != null) {
            inventory.setQuantity(inventory.getQuantity().add(donation.getQuantity()));
        } else {
            inventory = new Inventory();
            inventory.setWarehouse(warehouse);
            inventory.setResource(donation.getResource());
            inventory.setQuantity(donation.getQuantity());
        }
        inventoryRepository.save(inventory);

        actionLogService.logAction(adminName, "Принял пожертвование #" + donationId + " на склад: " + warehouse.getName());
        return donationRepository.save(donation);
    }
}