package com.volunteer.humanitarianapi.controllers;

import com.volunteer.humanitarianapi.dto.ResourceCreateDto;
import com.volunteer.humanitarianapi.models.Resource;
import com.volunteer.humanitarianapi.models.Role;
import com.volunteer.humanitarianapi.models.Status;
import com.volunteer.humanitarianapi.services.DictionaryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/dictionaries")
@Tag(name = "Справочники НКО", description = "Базовые данные системы (Ресурсы, Роли, Статусы)")
public class DictionaryController {

    private final DictionaryService dictionaryService;

    public DictionaryController(DictionaryService dictionaryService) {
        this.dictionaryService = dictionaryService;
    }

    @GetMapping("/resources")
    @Operation(summary = "Получить список ресурсов")
    public List<Resource> getResources() {
        return dictionaryService.getAllResources();
    }

    @PreAuthorize("hasAnyRole('COORDINATOR', 'ADMIN')")
    @PostMapping("/resources")
    @Operation(summary = "Добавить новый тип ресурса", description = "Принимает упрощенный JSON (DTO)")
    public Resource createResource(@RequestBody ResourceCreateDto dto) {
        return dictionaryService.createResource(dto);
    }

    @PreAuthorize("hasAnyRole('COORDINATOR', 'ADMIN')")
    @DeleteMapping("/resources/{id}")
    @Operation(summary = "Удалить тип ресурса")
    public void deleteResource(@PathVariable Long id) {
        dictionaryService.deleteResource(id);
    }

    @GetMapping("/roles")
    @Operation(summary = "Получить список ролей")
    public List<Role> getRoles() {
        return dictionaryService.getAllRoles();
    }

    @GetMapping("/statuses")
    @Operation(summary = "Получить список статусов")
    public List<Status> getStatuses() {
        return dictionaryService.getAllStatuses();
    }
}