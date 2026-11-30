package com.volunteer.humanitarianapi.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import java.math.BigDecimal;

@Data
@Schema(description = "Результат работы логистического калькулятора")
public class LogisticsResultDto {

    @Schema(description = "Общий расчетный вес груза (кг)", example = "250.50")
    private BigDecimal totalWeightKg;

    @Schema(description = "Общий расчетный объем груза (м3)", example = "1.20")
    private BigDecimal totalVolumeM3;

    @Schema(description = "Рекомендуемый тип транспорта", example = "Универсал / Кроссовер / Минивэн")
    private String recommendedVehicle;

    @Schema(description = "Системное сообщение", example = "Расчет успешно выполнен для 3 позиций.")
    private String message;
}