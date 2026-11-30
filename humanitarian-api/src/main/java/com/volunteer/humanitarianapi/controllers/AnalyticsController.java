package com.volunteer.humanitarianapi.controllers;

import com.volunteer.humanitarianapi.dto.DeficitItemDto;
import com.volunteer.humanitarianapi.dto.SystemStatsDto;
import com.volunteer.humanitarianapi.services.AnalyticsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/analytics")
@Tag(name = "Аналитика и Дашборды", description = "Публичная статистика работы волонтерской платформы")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    public AnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @GetMapping("/general")
    @Operation(summary = "Получить сводную статистику системы", description = "Возвращает количество заявок и волонтеров для главной страницы")
    public SystemStatsDto getGeneralStats() {
        return analyticsService.getGeneralStatistics();
    }

    @GetMapping("/deficit")
    @Operation(summary = "Отчет о дефиците (Что нужно принести)", description = "Показывает, каких ресурсов прямо сейчас не хватает на складах для закрытия открытых заявок")
    public List<DeficitItemDto> getDeficitReport() {
        return analyticsService.getDeficitReport();
    }
}