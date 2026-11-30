package com.volunteer.humanitarianapi.controllers;

import com.volunteer.humanitarianapi.dto.LogisticsResultDto;
import com.volunteer.humanitarianapi.models.AidRequest;
import com.volunteer.humanitarianapi.services.AidRequestService;
import com.volunteer.humanitarianapi.services.LogisticsService;
import com.volunteer.humanitarianapi.services.PdfGeneratorService; // Новый сервис
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/reports")
@Tag(name = "Отчеты и Документы", description = "Генерация маршрутных листов в PDF")
public class ReportController {

    private final AidRequestService aidRequestService;
    private final LogisticsService logisticsService;
    private final PdfGeneratorService pdfGeneratorService;

    public ReportController(AidRequestService aidRequestService,
                            LogisticsService logisticsService,
                            PdfGeneratorService pdfGeneratorService) {
        this.aidRequestService = aidRequestService;
        this.logisticsService = logisticsService;
        this.pdfGeneratorService = pdfGeneratorService;
    }

    @GetMapping("/{requestId}/waybill")
    @Operation(summary = "Скачать маршрутный лист (PDF)", description = "Генерирует PDF документ с использованием шрифта Gilroy")
    public ResponseEntity<byte[]> downloadWaybill(@PathVariable Long requestId) {

        AidRequest request = aidRequestService.getRequestById(requestId);
        LogisticsResultDto logistics = logisticsService.calculateForRequest(requestId);

        byte[] pdfBytes = pdfGeneratorService.generateWaybillPdf(request, logistics);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDispositionFormData("attachment", "waybill_" + requestId + ".pdf");

        return ResponseEntity.ok()
                .headers(headers)
                .body(pdfBytes);
    }
}