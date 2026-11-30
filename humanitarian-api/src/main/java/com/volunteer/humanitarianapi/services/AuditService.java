package com.volunteer.humanitarianapi.services;

import com.volunteer.humanitarianapi.models.ActionLog;
import com.volunteer.humanitarianapi.models.User;
import com.volunteer.humanitarianapi.repositories.ActionLogRepository;
import com.volunteer.humanitarianapi.repositories.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AuditService {

    private final ActionLogRepository actionLogRepository;
    private final UserRepository userRepository;

    public AuditService(ActionLogRepository actionLogRepository,
                        UserRepository userRepository) {
        this.actionLogRepository = actionLogRepository;
        this.userRepository = userRepository;
    }

    private void checkAdminAccess(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Пользователь не найден"));

        if (user.getRoles().stream().noneMatch(r -> "ADMIN".equals(r.getName()))) {
            throw new RuntimeException("ОТКАЗАНО: Просмотр системного аудита доступен только СУПЕРАДМИНУ!");
        }
    }

    public List<ActionLog> getActivityLogs(String username) {
        checkAdminAccess(username);
        return actionLogRepository.findAll();
    }
}