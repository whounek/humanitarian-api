package com.volunteer.humanitarianapi.controllers;

import com.volunteer.humanitarianapi.models.AidRequest;
import com.volunteer.humanitarianapi.services.AidRequestService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;

@RestController
@RequestMapping("/api/v1/delivery")
@Tag(name = "Пульт Водителя", description = "Управление процессом доставки гуманитарной помощи")
public class DeliveryController {

    private final AidRequestService aidRequestService;

    public DeliveryController(AidRequestService aidRequestService) {
        this.aidRequestService = aidRequestService;
    }

    @PostMapping("/{requestId}/take")
    @Operation(summary = "Взять заявку в работу", description = "Назначает текущего пользователя водителем")
    public AidRequest takeRequest(
            @PathVariable Long requestId,
            @Parameter(hidden = true) Principal principal) {
        return aidRequestService.assignDriverToRequest(requestId, principal.getName());
    }

    @PostMapping("/{requestId}/complete")
    @Operation(summary = "Подтвердить доставку", description = "Завершает процесс доставки")
    public AidRequest completeDelivery(
            @PathVariable Long requestId,
            @Parameter(hidden = true) Principal principal) {
        return aidRequestService.markAsDelivered(requestId, principal.getName());
    }
}