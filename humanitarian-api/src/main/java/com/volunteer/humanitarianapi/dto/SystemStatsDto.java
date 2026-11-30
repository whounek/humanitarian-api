package com.volunteer.humanitarianapi.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
@Schema(description = "Сводная статистика платформы для главного дашборда")
public class SystemStatsDto {

    @Schema(description = "Всего создано заявок за все время", example = "150")
    private long totalRequests;

    @Schema(description = "Заявок в статусе 'Доставлена' (Успех)", example = "120")
    private long completedRequests;

    @Schema(description = "Заявок, требующих помощи прямо сейчас", example = "30")
    private long activeRequests;

    @Schema(description = "Количество зарегистрированных волонтеров-водителей", example = "45")
    private long registeredDrivers;
}