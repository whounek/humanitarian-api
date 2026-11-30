package com.volunteer.humanitarianapi.controllers;

import com.volunteer.humanitarianapi.dto.PasswordChangeDto;
import com.volunteer.humanitarianapi.dto.UpdateProfileDto;
import com.volunteer.humanitarianapi.dto.UserProfileDto;
import com.volunteer.humanitarianapi.models.User;
import com.volunteer.humanitarianapi.repositories.AidRequestRepository;
import com.volunteer.humanitarianapi.repositories.UserRepository;
import com.volunteer.humanitarianapi.services.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;

@RestController
@RequestMapping("/api/v1/profiles")
@Tag(name = "Профили и Репутация", description = "Управление учетными данными волонтеров локального штаба")
public class ProfileController {

    private final UserRepository userRepository;
    private final AidRequestRepository aidRequestRepository;
    private final UserService userService;

    public ProfileController(UserRepository userRepository, AidRequestRepository aidRequestRepository, UserService userService) {
        this.userRepository = userRepository;
        this.aidRequestRepository = aidRequestRepository;
        this.userService = userService;
    }

    @GetMapping("/{username}")
    @Operation(summary = "Получить профиль пользователя", description = "Вычисляет карму и статистику доставок")
    public UserProfileDto getUserProfile(@PathVariable String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Пользователь не найден"));

        long deliveries = aidRequestRepository.findAll().stream()
                .filter(req -> req.getDriver() != null && req.getDriver().getId().equals(user.getId()))
                .filter(req -> req.getStatus().getId() == 5L || req.getStatus().getName().equalsIgnoreCase("Доставлено"))
                .count();

        long requests = aidRequestRepository.findAll().stream()
                .filter(req -> req.getAuthor().getId().equals(user.getId()))
                .count();

        int karma = (int) (deliveries * 50 + requests * 5);

        String roleName = user.getRoles().stream()
                .findFirst()
                .map(r -> r.getName())
                .orElse("USER");

        return UserProfileDto.builder()
                .username(user.getUsername())
                .role(roleName)
                .successfulDeliveries(deliveries)
                .createdRequests(requests)
                .karmaScore(karma)
                .build();
    }

    @PutMapping("/me/info")
    @Operation(summary = "Изменить свои данные (ФИО)")
    public User updateMyInfo(@RequestBody UpdateProfileDto dto, @Parameter(hidden = true) Principal principal) {
        return userService.updateProfileInfo(principal.getName(), dto.getFullName());
    }

    @PutMapping("/me/password")
    @Operation(summary = "Изменить свой пароль")
    public String updateMyPassword(@RequestBody PasswordChangeDto dto, @Parameter(hidden = true) Principal principal) {
        userService.updatePassword(principal.getName(), dto.getOldPassword(), dto.getNewPassword());
        return "Пароль успешно изменен";
    }
}