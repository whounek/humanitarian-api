package com.volunteer.humanitarianapi.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import java.math.BigDecimal;

@Data
@Schema(description = "Данные для добавления ресурса в заявку")
public class AidRequestItemAddDto {

    @Schema(description = "ID требуемого ресурса из справочника (например, 1 - Вода)", example = "1")
    private Long resourceId;

    @Schema(description = "Необходимое количество", example = "150.0")
    private BigDecimal quantity;
}