package com.volunteer.humanitarianapi.exceptions;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.LinkedHashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private Map<String, Object> createErrorBody(HttpStatus status, String error, String message) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("timestamp", LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));
        body.put("status", status.value());
        body.put("error", error);
        body.put("message", message);
        return body;
    }

    // 1. Перехватчик ошибок безопасности (403 Forbidden)
    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<Map<String, Object>> handleAccessDeniedException(AccessDeniedException ex) {
        return new ResponseEntity<>(createErrorBody(HttpStatus.FORBIDDEN, "Доступ запрещен", "У вас нет прав для выполнения этой операции. Обратитесь к руководству."), HttpStatus.FORBIDDEN);
    }

    // 2. Ресурс не найден (404 Not Found) - например склад или заявка не существует
    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<Map<String, Object>> handleResourceNotFoundException(ResourceNotFoundException ex) {
        return new ResponseEntity<>(createErrorBody(HttpStatus.NOT_FOUND, "Ресурс не найден", ex.getMessage()), HttpStatus.NOT_FOUND);
    }

    // 3. Нехватка ресурсов (409 Conflict) - дефицит на складе
    @ExceptionHandler(InsufficientResourceException.class)
    public ResponseEntity<Map<String, Object>> handleInsufficientResourceException(InsufficientResourceException ex) {
        return new ResponseEntity<>(createErrorBody(HttpStatus.CONFLICT, "Конфликт бизнес-логики", ex.getMessage()), HttpStatus.CONFLICT);
    }

    // 4. Остальные ошибки (400 Bad Request)
    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<Map<String, Object>> handleRuntimeException(RuntimeException ex) {
        return new ResponseEntity<>(createErrorBody(HttpStatus.BAD_REQUEST, "Ошибка запроса", ex.getMessage()), HttpStatus.BAD_REQUEST);
    }

    // 5. Непредвиденные ошибки сервера (500 Internal Server Error)
    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleGeneralException(Exception ex) {
        System.err.println("[СИСТЕМНАЯ ОШИБКА]: " + ex.getMessage());
        return new ResponseEntity<>(createErrorBody(HttpStatus.INTERNAL_SERVER_ERROR, "Системный сбой", "Произошла непредвиденная ошибка на сервере. Обратитесь к администратору."), HttpStatus.INTERNAL_SERVER_ERROR);
    }
}