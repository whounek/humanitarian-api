package com.volunteer.humanitarianapi.controllers;

import com.volunteer.humanitarianapi.dto.WarehouseCreateDto;
import org.springframework.security.access.prepost.PreAuthorize;
import com.volunteer.humanitarianapi.dto.InventoryBulkDto;
import com.volunteer.humanitarianapi.models.Inventory;
import com.volunteer.humanitarianapi.models.Warehouse;
import com.volunteer.humanitarianapi.services.WarehouseService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/warehouses")
@Tag(name = "Склады и Запасы", description = "Управление инфраструктурой НКО и остатками ресурсов")
public class WarehouseController {

    private final WarehouseService warehouseService;

    public WarehouseController(WarehouseService warehouseService) {
        this.warehouseService = warehouseService;
    }

    @GetMapping
    @Operation(summary = "Получить список всех складов")
    public List<Warehouse> getAllWarehouses() {
        return warehouseService.getAllWarehouses();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Получить склад по ID")
    public Warehouse getWarehouseById(@PathVariable Long id) {
        return warehouseService.getWarehouseById(id);
    }

    @PreAuthorize("hasAnyRole('COORDINATOR', 'ADMIN')")
    @PostMapping
    @Operation(summary = "Зарегистрировать новый склад", description = "Создает склад с указанием региона и вместимости")
    public Warehouse createWarehouse(@RequestBody WarehouseCreateDto dto) {
        return warehouseService.createWarehouse(dto);
    }

    @PreAuthorize("hasAnyRole('COORDINATOR', 'ADMIN')")
    @DeleteMapping("/{id}")
    @Operation(summary = "Удалить склад из системы")
    public void deleteWarehouse(@PathVariable Long id) {
        warehouseService.deleteWarehouse(id);
    }

    @GetMapping("/{id}/inventory")
    @Operation(summary = "Посмотреть остатки на складе")
    public List<Inventory> getInventory(@PathVariable Long id) {
        return warehouseService.getInventoryByWarehouse(id);
    }

    @PreAuthorize("hasAnyRole('COORDINATOR', 'ADMIN')")
    @PostMapping("/{id}/inventory/{resourceId}")
    @Operation(summary = "Оприходовать ресурс на склад")
    public Inventory addInventory(@PathVariable Long id, @PathVariable Long resourceId, @RequestBody Inventory inventory) {
        return warehouseService.addInventory(id, resourceId, inventory);
    }

    @PreAuthorize("hasAnyRole('COORDINATOR', 'ADMIN')")
    @DeleteMapping("/inventory/{inventoryId}")
    @Operation(summary = "Списать ресурс со склада (удалить позицию)")
    public void removeInventory(@PathVariable Long inventoryId) {
        warehouseService.removeInventory(inventoryId);
    }

    @PreAuthorize("hasAnyRole('COORDINATOR', 'ADMIN')")
    @PostMapping("/{id}/inventory/bulk")
    @Operation(summary = "Массовая загрузка на склад", description = "Принимает массив ресурсов для быстрой приемки фуры")
    public String addInventoryBulk(@PathVariable Long id, @RequestBody List<InventoryBulkDto> items) {
        for (InventoryBulkDto item : items) {
            Inventory inv = new Inventory();
            inv.setQuantity(item.getQuantity());
            warehouseService.addInventory(id, item.getResourceId(), inv);
        }
        return "Успешно оприходовано " + items.size() + " позиций.";
    }
}