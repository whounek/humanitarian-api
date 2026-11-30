package com.volunteer.humanitarianapi.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;

@Data
@Builder
@Schema(description = "Позиция в отчете о дефиците")
public class DeficitItemDto {

    @Schema(description = "Название ресурса", example = "Питьевая вода")
    private String resourceName;

    @Schema(description = "Сколько всего нужно по открытым заявкам", example = "500.0")
    private BigDecimal requiredQuantity;

    @Schema(description = "Сколько сейчас есть на всех складах", example = "100.0")
    private BigDecimal availableQuantity;

    @Schema(description = "Нехватка (дефицит)", example = "400.0")
    private BigDecimal deficitQuantity;
}