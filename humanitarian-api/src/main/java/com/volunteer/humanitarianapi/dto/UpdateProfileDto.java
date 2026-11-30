package com.volunteer.humanitarianapi.dto;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

@Data
public class UpdateProfileDto {
    @Schema(description = "Новое ФИО", example = "Иван Петрович")
    private String fullName;
}