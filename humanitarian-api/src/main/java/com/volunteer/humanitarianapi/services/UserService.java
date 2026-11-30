package com.volunteer.humanitarianapi.services;

import com.volunteer.humanitarianapi.models.Role;
import com.volunteer.humanitarianapi.models.User;
import com.volunteer.humanitarianapi.repositories.RoleRepository;
import com.volunteer.humanitarianapi.repositories.UserRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Set;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final ActionLogService actionLogService;
    private final PasswordEncoder passwordEncoder;
    private final RoleRepository roleRepository;

    public UserService(UserRepository userRepository, ActionLogService actionLogService, PasswordEncoder passwordEncoder, RoleRepository roleRepository) {
        this.userRepository = userRepository;
        this.actionLogService = actionLogService;
        this.passwordEncoder = passwordEncoder;
        this.roleRepository = roleRepository;
    }

    public User registerUser(String username, String password, String fullName) {
        if (userRepository.findByUsername(username).isPresent()) {
            throw new RuntimeException("Ошибка: Пользователь с логином '" + username + "' уже существует.");
        }

        User user = new User();
        user.setUsername(username);
        user.setPassword(passwordEncoder.encode(password));
        user.setFullName(fullName);

        Role defaultRole = roleRepository.findByName("USER")
                .orElseThrow(() -> new RuntimeException("Системная роль USER не найдена в БД"));
        user.setRoles(Set.of(defaultRole));

        user.setIsActive(true);

        User savedUser = userRepository.save(user);
        actionLogService.logAction("SYSTEM", "Зарегистрирован новый волонтер: " + username);
        return savedUser;
    }

    public void login(String username, String password) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Ошибка: Пользователь не найден"));

        if (!user.getIsActive()) {
            throw new RuntimeException("Ошибка: Аккаунт сотрудника заблокирован!");
        }

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new RuntimeException("Ошибка: Неверный пароль");
        }
    }

    private void checkAdminAccess(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Пользователь не найден"));

        if (user.getRoles().stream().noneMatch(r -> "ADMIN".equals(r.getName()))) {
            throw new RuntimeException("ОТКАЗАНО: Доступ разрешен только СУПЕРАДМИНУ!");
        }
    }

    public List<User> getAllUsers(String adminUsername) {
        checkAdminAccess(adminUsername);
        return userRepository.findAll();
    }

    public String blockUser(Long id, String adminUsername) {
        checkAdminAccess(adminUsername);
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("Пользователь не найден"));

        if (user.getRoles().stream().anyMatch(r -> "ADMIN".equals(r.getName()))) {
            throw new RuntimeException("ОШИБКА: Нельзя заблокировать другого суперадмина!");
        }

        user.setIsActive(false);
        userRepository.save(user);
        actionLogService.logAction(adminUsername, "Заблокировал сотрудника ID: " + id);
        return "Сотрудник успешно заблокирован.";
    }

    public String unblockUser(Long id, String adminUsername) {
        checkAdminAccess(adminUsername);
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("Пользователь не найден"));

        user.setIsActive(true);
        userRepository.save(user);
        actionLogService.logAction(adminUsername, "Разблокировал сотрудника ID: " + id);
        return "Сотрудник успешно разблокирован.";
    }

    public void changeUserRole(Long id, String newRole, String adminUsername) {
        checkAdminAccess(adminUsername);
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("Пользователь не найден"));

        if (user.getUsername().equals(adminUsername)) {
            throw new RuntimeException("ОШИБКА: Нельзя изменить роль самому себе!");
        }

        Role role = roleRepository.findByName(newRole)
                .orElseThrow(() -> new RuntimeException("Системная роль " + newRole + " не найдена в БД"));

        user.getRoles().clear();
        user.getRoles().add(role);

        userRepository.save(user);
        actionLogService.logAction(adminUsername, "Изменил роль пользователя ID: " + id + " на " + newRole);
    }

    public String deleteUser(Long id, String adminUsername) {
        checkAdminAccess(adminUsername);
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("Пользователь не найден"));

        if (user.getRoles().stream().anyMatch(r -> "ADMIN".equals(r.getName()))) {
            throw new RuntimeException("ОШИБКА: Нельзя удалить аккаунт администратора!");
        }

        try {
            userRepository.delete(user);
            actionLogService.logAction(adminUsername, "Безвозвратно удалил пользователя ID: " + id);
            return "Пользователь успешно удален.";
        } catch (DataIntegrityViolationException e) {
            throw new RuntimeException("Удаление невозможно: пользователь уже участвует в процессах (создал заявку или груз). Используйте кнопку 'Отстранить'.");
        }
    }

    public User updateProfileInfo(String username, String newFullName) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Пользователь не найден"));

        if (newFullName != null && !newFullName.isBlank()) {
            user.setFullName(newFullName.trim());
        }
        return userRepository.save(user);
    }

    public void updatePassword(String username, String oldPassword, String newPassword) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Пользователь не найден"));

        if (!passwordEncoder.matches(oldPassword, user.getPassword())) {
            throw new RuntimeException("Ошибка: Текущий пароль указан неверно");
        }

        if (newPassword == null || newPassword.length() < 6) {
            throw new RuntimeException("Ошибка: Новый пароль должен содержать минимум 6 символов");
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
        actionLogService.logAction(username, "Изменил свой пароль");
    }
}