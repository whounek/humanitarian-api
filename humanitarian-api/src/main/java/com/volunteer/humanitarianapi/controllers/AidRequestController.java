package com.volunteer.humanitarianapi.controllers;

import com.volunteer.humanitarianapi.dto.AidRequestCreateDto;
import com.volunteer.humanitarianapi.dto.AidRequestItemAddDto;
import com.volunteer.humanitarianapi.models.AidRequest;
import com.volunteer.humanitarianapi.models.AidRequestItem;
import com.volunteer.humanitarianapi.services.AidRequestService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/v1/requests")
@Tag(name = "Доска нужд (Заявки)", description = "Публичные потребности и формирование гуманитарных корзин")
public class AidRequestController {

    private final AidRequestService aidRequestService;

    public AidRequestController(AidRequestService aidRequestService) {
        this.aidRequestService = aidRequestService;
    }

    @GetMapping
    @Operation(summary = "Получить все открытые заявки (Публичная лента)")
    public List<AidRequest> getAllRequests() {
        return aidRequestService.getAllRequests();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Посмотреть детали конкретной заявки")
    public AidRequest getRequestById(@PathVariable Long id) {
        return aidRequestService.getRequestById(id);
    }

    @PostMapping
    @Operation(summary = "Создать новую заявку на помощь")
    public AidRequest createRequest(
            @RequestBody AidRequestCreateDto dto,
            @Parameter(hidden = true) Principal principal) {
        return aidRequestService.createRequest(dto, principal.getName());
    }

    @PostMapping("/{id}/items")
    @Operation(summary = "Добавить потребность в заявку")
    public AidRequestItem addItemToRequest(
            @PathVariable Long id,
            @RequestBody AidRequestItemAddDto itemDto,
            @Parameter(hidden = true) Principal principal) {
        return aidRequestService.addItemToRequest(id, itemDto, principal.getName());
    }

    @DeleteMapping("/{id}/items/{itemId}")
    @Operation(summary = "Удалить позицию из корзины заявки")
    public void removeItemFromRequest(
            @PathVariable Long id,
            @PathVariable Long itemId,
            @Parameter(hidden = true) Principal principal) {
        aidRequestService.removeItemFromRequest(id, itemId, principal.getName());
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Удалить заявку целиком")
    public void deleteRequest(@PathVariable Long id, @Parameter(hidden = true) Principal principal) {
        aidRequestService.deleteRequest(id, principal.getName());
    }
}