package com.volunteer.humanitarianapi.repositories;
import com.volunteer.humanitarianapi.models.Donation;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DonationRepository extends JpaRepository<Donation, Long> {}