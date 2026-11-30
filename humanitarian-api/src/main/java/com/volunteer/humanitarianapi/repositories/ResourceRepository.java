package com.volunteer.humanitarianapi.repositories;

import com.volunteer.humanitarianapi.models.Resource;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ResourceRepository extends JpaRepository<Resource, Long> {
}