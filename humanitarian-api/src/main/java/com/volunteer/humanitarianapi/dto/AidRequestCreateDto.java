package com.volunteer.humanitarianapi.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

@Data
@Schema(description = "Данные для создания новой заявки (Открытая доска нужд)")
public class AidRequestCreateDto {

    @Schema(description = "Свободное описание ситуации", example = "В школе №5 укрываются люди, срочно нужны продукты и вода.")
    private String description;

    @Schema(description = "Регион или точный адрес точки сбора", example = "г. Ростов, ул. Садовая 10")
    private String region;

    @Schema(description = "Количество пострадавших людей", example = "50")
    private Integer affectedPeople;

    @Schema(description = "На сколько дней требуется поддержка", example = "3")
    private Integer durationDays;
}