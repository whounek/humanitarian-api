package com.volunteer.humanitarianapi.services;

import com.volunteer.humanitarianapi.dto.AidRequestCreateDto;
import com.volunteer.humanitarianapi.dto.AidRequestItemAddDto;
import com.volunteer.humanitarianapi.models.*;
import com.volunteer.humanitarianapi.repositories.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AidRequestService {

    private final AidRequestRepository aidRequestRepository;
    private final AidRequestItemRepository aidRequestItemRepository;
    private final ResourceRepository resourceRepository;
    private final UserRepository userRepository;
    private final StatusRepository statusRepository;
    private final ActionLogService actionLogService;

    public AidRequestService(AidRequestRepository aidRequestRepository,
                             AidRequestItemRepository aidRequestItemRepository,
                             ResourceRepository resourceRepository,
                             UserRepository userRepository,
                             StatusRepository statusRepository,
                             ActionLogService actionLogService) {
        this.aidRequestRepository = aidRequestRepository;
        this.aidRequestItemRepository = aidRequestItemRepository;
        this.resourceRepository = resourceRepository;
        this.userRepository = userRepository;
        this.statusRepository = statusRepository;
        this.actionLogService = actionLogService;
    }

    public List<AidRequest> getAllRequests() {
        return aidRequestRepository.findAll();
    }

    public AidRequest getRequestById(Long id) {
        return aidRequestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Заявка с ID " + id + " не найдена"));
    }

    @Transactional
    public AidRequest createRequest(AidRequestCreateDto dto, String username) {
        User author = userRepository.findByUsername(username).orElseThrow();
        Status status = statusRepository.findById(1L).orElseThrow();

        AidRequest request = new AidRequest();
        request.setAuthor(author);
        request.setStatus(status);
        request.setDescription(dto.getDescription());
        request.setRegion(dto.getRegion());
        request.setAffectedPeople(dto.getAffectedPeople());
        request.setDurationDays(dto.getDurationDays());

        AidRequest savedRequest = aidRequestRepository.save(request);
        actionLogService.logAction(username, "Создана новая заявка #" + savedRequest.getId());
        return savedRequest;
    }

    @Transactional
    public AidRequestItem addItemToRequest(Long requestId, AidRequestItemAddDto itemDto, String username) {
        AidRequest request = getRequestById(requestId);
        Resource resource = resourceRepository.findById(itemDto.getResourceId()).orElseThrow();

        AidRequestItem item = new AidRequestItem();
        item.setAidRequest(request);
        item.setResource(resource);
        item.setQuantity(itemDto.getQuantity());

        return aidRequestItemRepository.save(item);
    }

    @Transactional
    public void removeItemFromRequest(Long requestId, Long itemId, String username) {
        AidRequest request = getRequestById(requestId);
        AidRequestItem item = aidRequestItemRepository.findById(itemId).orElseThrow();
        request.getItems().remove(item);
        aidRequestItemRepository.delete(item);
    }

    @Transactional
    public AidRequest assignDriverToRequest(Long requestId, String driverUsername) {
        AidRequest request = getRequestById(requestId);
        User driver = userRepository.findByUsername(driverUsername).orElseThrow();

        if (request.getDriver() != null) {
            throw new RuntimeException("Ошибка: Заявка уже взята другим водителем");
        }

        request.setDriver(driver);

        if (request.getStatus().getId() == 1L) {
            Status inProgressStatus = statusRepository.findById(2L).orElseThrow();
            request.setStatus(inProgressStatus);
        }

        actionLogService.logAction(driverUsername, "Водитель взял в работу заявку #" + requestId);
        return aidRequestRepository.save(request);
    }

    @Transactional
    public AidRequest markAsDelivered(Long requestId, String driverUsername) {
        AidRequest request = getRequestById(requestId);

        if (request.getDriver() == null || !request.getDriver().getUsername().equals(driverUsername)) {
            throw new RuntimeException("Ошибка: Вы не являетесь водителем этой заявки");
        }

        if (request.getStatus().getId() != 4L) {
            throw new RuntimeException("Ошибка: Вы не можете доставить груз. Координатор склада еще не оформил отгрузку!");
        }

        Status deliveredStatus = statusRepository.findById(5L)
                .orElseThrow(() -> new RuntimeException("Статус 'Доставлено' (ID=5) не найден"));
        request.setStatus(deliveredStatus);

        actionLogService.logAction(driverUsername, "Заявка #" + requestId + " успешно доставлена получателю.");
        return aidRequestRepository.save(request);
    }

    public void deleteRequest(Long id, String username) {
        aidRequestRepository.deleteById(id);
    }
}