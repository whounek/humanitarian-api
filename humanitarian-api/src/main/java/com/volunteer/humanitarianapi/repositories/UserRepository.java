package com.volunteer.humanitarianapi.repositories;

import com.volunteer.humanitarianapi.models.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByUsername(String username);
    long countByRegion(String region);
    long countByRolesName(String roleName);
}