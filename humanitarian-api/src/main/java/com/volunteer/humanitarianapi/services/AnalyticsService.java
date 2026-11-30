package com.volunteer.humanitarianapi.services;

import com.volunteer.humanitarianapi.dto.DeficitItemDto;
import com.volunteer.humanitarianapi.dto.SystemStatsDto;
import com.volunteer.humanitarianapi.models.AidRequest;
import com.volunteer.humanitarianapi.models.AidRequestItem;
import com.volunteer.humanitarianapi.models.Inventory;
import com.volunteer.humanitarianapi.repositories.AidRequestRepository;
import com.volunteer.humanitarianapi.repositories.InventoryRepository;
import com.volunteer.humanitarianapi.repositories.UserRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class AnalyticsService {

    private final AidRequestRepository aidRequestRepository;
    private final UserRepository userRepository;
    private final InventoryRepository inventoryRepository;

    public AnalyticsService(AidRequestRepository aidRequestRepository,
                            UserRepository userRepository,
                            InventoryRepository inventoryRepository) {
        this.aidRequestRepository = aidRequestRepository;
        this.userRepository = userRepository;
        this.inventoryRepository = inventoryRepository;
    }

    public SystemStatsDto getGeneralStatistics() {

        long total = aidRequestRepository.count();

        long completed = aidRequestRepository.countByStatusId(5L);

        long active = total - completed;

        long drivers = userRepository.countByRolesName("DRIVER");

        return SystemStatsDto.builder()
                .totalRequests(total)
                .completedRequests(completed)
                .activeRequests(active)
                .registeredDrivers(drivers)
                .build();
    }

    public List<DeficitItemDto> getDeficitReport() {
        Map<Long, BigDecimal> requiredMap = new HashMap<>();
        Map<Long, String> resourceNames = new HashMap<>();

        List<AidRequest> activeRequests = aidRequestRepository.findAll().stream()
                .filter(req -> req.getStatus() == null || req.getStatus().getId() < 5L)
                .collect(Collectors.toList());

        for (AidRequest request : activeRequests) {
            if (request.getItems() != null) {
                for (AidRequestItem item : request.getItems()) {
                    if (item.getResource() != null && item.getQuantity() != null) {
                        Long resId = item.getResource().getId();
                        requiredMap.merge(resId, item.getQuantity(), BigDecimal::add);
                        resourceNames.put(resId, item.getResource().getName());
                    }
                }
            }
        }

        Map<Long, BigDecimal> availableMap = new HashMap<>();
        List<Inventory> allInventory = inventoryRepository.findAll();
        for (Inventory inv : allInventory) {
            if (inv.getResource() != null && inv.getQuantity() != null) {
                availableMap.merge(inv.getResource().getId(), inv.getQuantity(), BigDecimal::add);
            }
        }

        List<DeficitItemDto> deficitReport = new ArrayList<>();
        for (Map.Entry<Long, BigDecimal> entry : requiredMap.entrySet()) {
            Long resId = entry.getKey();
            BigDecimal required = entry.getValue();
            BigDecimal available = availableMap.getOrDefault(resId, BigDecimal.ZERO);

            if (required.compareTo(available) > 0) {
                BigDecimal deficit = required.subtract(available);
                deficitReport.add(DeficitItemDto.builder()
                        .resourceName(resourceNames.get(resId))
                        .requiredQuantity(required)
                        .availableQuantity(available)
                        .deficitQuantity(deficit)
                        .build());
            }
        }

        deficitReport.sort((a, b) -> b.getDeficitQuantity().compareTo(a.getDeficitQuantity()));

        return deficitReport;
    }
}