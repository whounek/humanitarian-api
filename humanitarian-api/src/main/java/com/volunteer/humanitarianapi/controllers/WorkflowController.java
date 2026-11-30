package com.volunteer.humanitarianapi.controllers;

import com.volunteer.humanitarianapi.services.WorkflowService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;

@RestController
@RequestMapping("/api/v1/workflow")
@Tag(name = "Управление складом и отгрузкой", description = "Утверждение заявок и автоматическое списание ресурсов со склада")
public class WorkflowController {

    private final WorkflowService workflowService;

    public WorkflowController(WorkflowService workflowService) {
        this.workflowService = workflowService;
    }

    @PostMapping("/{id}/1-send-to-processing")
    @Operation(summary = "Взять заявку в сборку", description = "Менеджер хаба берет заявку в работу.")
    public String sendToProcessing(
            @PathVariable Long id,
            @Parameter(hidden = true) Principal principal) {
        return workflowService.sendToProcessing(id, principal.getName());
    }

    @PostMapping("/{id}/2-approve-shipping")
    @Operation(summary = "Отгрузить водителю (со списанием)", description = "Проверяет остатки на хабе, списывает ресурсы по корзине заявки и готовит к выдаче водителю.")
    public String approveForShipping(
            @PathVariable Long id,
            @RequestParam @Parameter(description = "ID склада (Хаба), с которого списываем вещи") Long warehouseId,
            @Parameter(hidden = true) Principal principal) {
        return workflowService.approveForShipping(id, warehouseId, principal.getName());
    }
}