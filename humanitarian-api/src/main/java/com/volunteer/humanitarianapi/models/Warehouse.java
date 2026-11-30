package com.volunteer.humanitarianapi.models;

import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;

@Entity
@Table(name = "warehouses")
@Data
public class Warehouse {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column
    private String region;

    @Column
    private String address;

    @Column(name = "capacity_m3", precision = 10, scale = 2)
    private BigDecimal capacityM3;
}