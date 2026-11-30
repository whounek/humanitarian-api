package com.volunteer.humanitarianapi.services;

import com.volunteer.humanitarianapi.dto.ResourceCreateDto;
import com.volunteer.humanitarianapi.models.Resource;
import com.volunteer.humanitarianapi.models.Role;
import com.volunteer.humanitarianapi.models.Status;
import com.volunteer.humanitarianapi.repositories.ResourceRepository;
import com.volunteer.humanitarianapi.repositories.RoleRepository;
import com.volunteer.humanitarianapi.repositories.StatusRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class DictionaryService {

    private final ResourceRepository resourceRepository;
    private final RoleRepository roleRepository;
    private final StatusRepository statusRepository;

    @PersistenceContext
    private EntityManager entityManager;

    public DictionaryService(ResourceRepository resourceRepository,
                             RoleRepository roleRepository,
                             StatusRepository statusRepository) {
        this.resourceRepository = resourceRepository;
        this.roleRepository = roleRepository;
        this.statusRepository = statusRepository;
    }

    public List<Resource> getAllResources() {
        return resourceRepository.findAll();
    }

    public Resource createResource(ResourceCreateDto dto) {
        Resource resource = new Resource();
        resource.setSystemCode(dto.getSystemCode());
        resource.setName(dto.getName());
        resource.setWeightKg(dto.getWeightKg());
        resource.setVolumeM3(dto.getVolumeM3());
        return resourceRepository.save(resource);
    }

    @Transactional
    public void deleteResource(Long id) {
        Long usageCount = (Long) entityManager.createQuery("SELECT COUNT(a) FROM AidRequestItem a WHERE a.resource.id = :id")
                .setParameter("id", id)
                .getSingleResult();

        if (usageCount > 0) {
            throw new RuntimeException("Отклонено: Ресурс используется в " + usageCount + " заявке(ах). Удаление запрещено.");
        }

        Long inventoryCount = (Long) entityManager.createQuery("SELECT COUNT(i) FROM Inventory i WHERE i.resource.id = :id AND i.quantity > 0")
                .setParameter("id", id)
                .getSingleResult();

        if (inventoryCount > 0) {
            throw new RuntimeException("Отклонено: Ресурс физически числится на складах. Сначала обнулите остатки.");
        }

        entityManager.createQuery("DELETE FROM Inventory i WHERE i.resource.id = :id").setParameter("id", id).executeUpdate();
        entityManager.flush();
        entityManager.clear();
        entityManager.createQuery("DELETE FROM Resource r WHERE r.id = :id").setParameter("id", id).executeUpdate();
    }

    public List<Role> getAllRoles() {
        return roleRepository.findAll();
    }

    public List<Status> getAllStatuses() {
        return statusRepository.findAll();
    }
}