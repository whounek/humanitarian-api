package com.volunteer.humanitarianapi.controllers;

import com.volunteer.humanitarianapi.models.ActionLog;
import com.volunteer.humanitarianapi.services.ActionLogService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/audit")
@Tag(name = "Лента активности (Аудит)", description = "Прозрачная история всех действий в системе")
public class AuditController {

    private final ActionLogService actionLogService;

    public AuditController(ActionLogService actionLogService) {
        this.actionLogService = actionLogService;
    }

    @GetMapping("/logs")
    @Operation(summary = "Общая лента добрых дел", description = "Показывает все последние события на платформе")
    public List<ActionLog> getPublicFeed() {
        return actionLogService.getAllLogs();
    }

    @GetMapping("/logs/{username}")
    @Operation(summary = "История конкретного волонтера", description = "Показывает все действия выбранного пользователя")
    public List<ActionLog> getUserFeed(@PathVariable String username) {
        return actionLogService.getUserLogs(username);
    }
}