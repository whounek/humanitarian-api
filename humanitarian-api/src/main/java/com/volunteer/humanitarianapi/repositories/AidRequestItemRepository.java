package com.volunteer.humanitarianapi.repositories;

import com.volunteer.humanitarianapi.models.AidRequestItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AidRequestItemRepository extends JpaRepository<AidRequestItem, Long> {
}