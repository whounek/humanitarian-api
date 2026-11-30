package com.volunteer.humanitarianapi.controllers;

import com.volunteer.humanitarianapi.models.User;
import com.volunteer.humanitarianapi.services.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin/users")
@Tag(name = "Админка", description = "Управление персоналом (Только для ADMIN)")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final UserService userService;

    public AdminController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    @Operation(summary = "Получить список всех сотрудников")
    public List<User> getAllUsers(@Parameter(hidden = true) Principal principal) {
        return userService.getAllUsers(principal.getName());
    }

    @PutMapping("/{id}/block")
    @Operation(summary = "Заблокировать сотрудника", description = "Отстраняет сотрудника от работы (Soft Delete)")
    public Map<String, String> blockUser(@PathVariable Long id, @Parameter(hidden = true) Principal principal) {
        return Map.of("message", userService.blockUser(id, principal.getName()));
    }

    @PutMapping("/{id}/unblock")
    @Operation(summary = "Разблокировать сотрудника", description = "Восстанавливает доступ к системе")
    public Map<String, String> unblockUser(@PathVariable Long id, @Parameter(hidden = true) Principal principal) {
        return Map.of("message", userService.unblockUser(id, principal.getName()));
    }

    @PutMapping("/{id}/role")
    @Operation(summary = "Изменить роль пользователя", description = "Назначить координатора, водителя или админа")
    public Map<String, String> changeUserRole(@PathVariable Long id, @RequestParam String newRole, @Parameter(hidden = true) Principal principal) {
        List<String> allowedRoles = List.of("USER", "DRIVER", "COORDINATOR", "ADMIN");
        String roleToSet = newRole.trim().toUpperCase();

        if (!allowedRoles.contains(roleToSet)) {
            throw new RuntimeException("Ошибка: Недопустимая роль. Используйте: USER, DRIVER, COORDINATOR, ADMIN");
        }

        userService.changeUserRole(id, roleToSet, principal.getName());
        return Map.of("message", "Роль успешно изменена на " + roleToSet);
    }
}