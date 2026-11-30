package com.volunteer.humanitarianapi.services;

import com.volunteer.humanitarianapi.models.ActionLog;
import com.volunteer.humanitarianapi.repositories.ActionLogRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ActionLogService {

    private final ActionLogRepository actionLogRepository;

    public ActionLogService(ActionLogRepository actionLogRepository) {
        this.actionLogRepository = actionLogRepository;
    }

    public void logAction(String username, String action) {
        ActionLog log = new ActionLog();
        log.setUsername(username);
        log.setAction(action);
        log.setActionDetail("");
        actionLogRepository.save(log);
    }

    public List<ActionLog> getAllLogs() {
        return actionLogRepository.findAll().stream()
                .sorted((a, b) -> b.getTimestamp().compareTo(a.getTimestamp()))
                .toList();
    }

    public List<ActionLog> getUserLogs(String username) {
        return actionLogRepository.findAll().stream()
                .filter(log -> log.getUsername().equals(username))
                .sorted((a, b) -> b.getTimestamp().compareTo(a.getTimestamp()))
                .toList();
    }
}