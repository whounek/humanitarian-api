package com.volunteer.humanitarianapi.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;

@Schema(description = "Данные для создания нового ресурса (упрощенная форма)")
public class ResourceCreateDto {

    @Schema(description = "Системный код (уникальный)", example = "WATER_05_L") // Добавили поле
    private String systemCode;

    @Schema(description = "Название ресурса", example = "Вода питьевая (0.5л)")
    private String name;

    @Schema(description = "Вес одной единицы (кг)", example = "0.5")
    private BigDecimal weightKg;

    @Schema(description = "Объем одной единицы (м3)", example = "0.0006")
    private BigDecimal volumeM3;

    public ResourceCreateDto() {}

    // Геттеры и сеттеры
    public String getSystemCode() { return systemCode; }
    public void setSystemCode(String systemCode) { this.systemCode = systemCode; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public BigDecimal getWeightKg() { return weightKg; }
    public void setWeightKg(BigDecimal weightKg) { this.weightKg = weightKg; }

    public BigDecimal getVolumeM3() { return volumeM3; }
    public void setVolumeM3(BigDecimal volumeM3) { this.volumeM3 = volumeM3; }
}