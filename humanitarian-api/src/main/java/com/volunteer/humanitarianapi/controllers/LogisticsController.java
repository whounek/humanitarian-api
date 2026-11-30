package com.volunteer.humanitarianapi.controllers;

import com.volunteer.humanitarianapi.dto.LogisticsResultDto;
import com.volunteer.humanitarianapi.services.LogisticsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/logistics")
@Tag(name = "Логистика и Транспорт", description = "Автоматизированный расчет весогабаритных характеристик и подбор авто")
public class LogisticsController {

    private final LogisticsService logisticsService;

    public LogisticsController(LogisticsService logisticsService) {
        this.logisticsService = logisticsService;
    }

    @GetMapping("/calculate/{requestId}")
    @Operation(summary = "Рассчитать логистику для заявки",
            description = "Анализирует все позиции в заявке и выдает требования к транспорту волонтера")
    public LogisticsResultDto calculateLogistics(@PathVariable Long requestId) {
        return logisticsService.calculateForRequest(requestId);
    }
}