package com.volunteer.humanitarianapi.controllers;

import com.volunteer.humanitarianapi.models.Donation;
import com.volunteer.humanitarianapi.services.DonationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/v1/donations")
@Tag(name = "Пожертвования", description = "Передача ресурсов от волонтеров на распределительные склады штаба")
public class DonationController {

    private final DonationService donationService;

    public DonationController(DonationService donationService) {
        this.donationService = donationService;
    }

    @Operation(summary = "Получить список всех пожертвований")
    @GetMapping
    public List<Donation> getAllDonations() {
        return donationService.getAllDonations();
    }

    @Operation(summary = "Оформить передачу (пожертвование) ресурса")
    @PostMapping
    public Donation createDonation(@RequestParam Long resourceId, @RequestParam BigDecimal quantity, Principal principal) {
        return donationService.createDonation(principal.getName(), resourceId, quantity);
    }

    @Operation(summary = "Принять пожертвование на выбранный склад")
    @PostMapping("/{id}/accept")
    public Donation acceptDonation(@PathVariable Long id, @RequestParam Long warehouseId, Principal principal) {
        return donationService.acceptDonation(id, warehouseId, principal.getName());
    }
}