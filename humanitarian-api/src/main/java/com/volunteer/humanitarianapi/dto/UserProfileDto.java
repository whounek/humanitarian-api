package com.volunteer.humanitarianapi.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
@Schema(description = "Публичный профиль волонтера")
public class UserProfileDto {
    private String username;
    private String role;

    @Schema(description = "Очки репутации в системе")
    private int karmaScore;

    @Schema(description = "Сколько раз человек помог (доставил груз)")
    private long successfulDeliveries;

    @Schema(description = "Сколько заявок о помощи создал")
    private long createdRequests;
}