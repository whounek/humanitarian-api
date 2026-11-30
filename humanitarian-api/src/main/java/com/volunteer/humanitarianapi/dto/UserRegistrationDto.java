package com.volunteer.humanitarianapi.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Данные для регистрации нового сотрудника")
public class UserRegistrationDto {

    @Schema(description = "Логин сотрудника", example = "ivan_logist")
    private String username;

    @Schema(description = "Пароль (будет зашифрован)", example = "strong_pass123")
    private String password;

    @Schema(description = "ФИО сотрудника", example = "Иванов Иван Иванович")
    private String fullName;

    public UserRegistrationDto() {}

    // Геттеры и сеттеры
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
}