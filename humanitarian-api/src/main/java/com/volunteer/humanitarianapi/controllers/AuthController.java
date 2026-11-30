package com.volunteer.humanitarianapi.controllers;

import com.volunteer.humanitarianapi.dto.UserRegistrationDto;
import com.volunteer.humanitarianapi.models.Role;
import com.volunteer.humanitarianapi.models.User;
import com.volunteer.humanitarianapi.security.JwtUtil;
import com.volunteer.humanitarianapi.services.UserService;
import com.volunteer.humanitarianapi.repositories.UserRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.media.Schema;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
@CrossOrigin(origins = "http://localhost:5173")
@Tag(name = "Авторизация", description = "Регистрация и вход (JWT)")
public class AuthController {

    private final UserService userService;
    private final JwtUtil jwtUtil;
    private final UserRepository userRepository;

    public AuthController(UserService userService, JwtUtil jwtUtil, UserRepository userRepository) {
        this.userService = userService;
        this.jwtUtil = jwtUtil;
        this.userRepository = userRepository;
    }

    @PostMapping("/register")
    @Operation(summary = "Регистрация нового сотрудника", description = "Создает пользователя. По умолчанию выдается базовая роль USER.")
    public User register(@RequestBody UserRegistrationDto requestDto) {
        String username = (requestDto.getUsername() != null) ? requestDto.getUsername().trim() : "user_" + System.currentTimeMillis();
        String password = (requestDto.getPassword() != null) ? requestDto.getPassword().trim() : "default_pass";
        String fullName = (requestDto.getFullName() != null) ? requestDto.getFullName().trim() : "Анонимный волонтер";

        return userService.registerUser(username, password, fullName);
    }

    @Schema(description = "Данные для входа")
    static class LoginRequest {
        public String username;
        public String password;
    }

    @PostMapping("/login")
    @Operation(summary = "Вход в систему", description = "Возвращает JWT-токен")
    public String login(@RequestBody LoginRequest loginRequest) {
        String username = (loginRequest.username != null) ? loginRequest.username.trim() : "";
        String password = (loginRequest.password != null) ? loginRequest.password.trim() : "";

        userService.login(username, password);

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Пользователь не найден в базе"));

        String roleName = user.getRoles().stream()
                .findFirst()
                .map(Role::getName)
                .orElse("USER");

        return jwtUtil.generateToken(user.getUsername(), roleName);
    }
}