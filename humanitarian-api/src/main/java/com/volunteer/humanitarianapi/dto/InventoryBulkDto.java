package com.volunteer.humanitarianapi.dto;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class InventoryBulkDto {
    private Long resourceId;
    private BigDecimal quantity;
}