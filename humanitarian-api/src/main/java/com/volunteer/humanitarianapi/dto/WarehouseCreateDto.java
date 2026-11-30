package com.volunteer.humanitarianapi.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;

@Schema(description = "Данные для регистрации нового склада")
public class WarehouseCreateDto {

    @Schema(description = "Название склада", example = "Главный распределительный центр")
    private String name;

    @Schema(description = "Регион", example = "Московская область")
    private String region;

    @Schema(description = "Адрес", example = "г. Химки, ул. Заводская, 1")
    private String address;

    @Schema(description = "Вместимость склада (кубические метры)", example = "5000.00")
    private BigDecimal capacityM3;

    public WarehouseCreateDto() {}

    // Геттеры и сеттеры
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getRegion() { return region; }
    public void setRegion(String region) { this.region = region; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public BigDecimal getCapacityM3() { return capacityM3; }
    public void setCapacityM3(BigDecimal capacityM3) { this.capacityM3 = capacityM3; }
}