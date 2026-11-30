package com.volunteer.humanitarianapi.repositories;

import com.volunteer.humanitarianapi.models.AidRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AidRequestRepository extends JpaRepository<AidRequest, Long> {
    List<AidRequest> findByAuthorId(Long authorId);
    List<AidRequest> findByStatusId(Long statusId);

    long countByStatusId(Long statusId);
}