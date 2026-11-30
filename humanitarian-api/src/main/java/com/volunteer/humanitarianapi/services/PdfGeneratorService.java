package com.volunteer.humanitarianapi.services;

import com.itextpdf.io.font.PdfEncodings;
import com.itextpdf.kernel.font.PdfFont;
import com.itextpdf.kernel.font.PdfFontFactory;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.Paragraph;
import com.itextpdf.layout.element.Table;
import com.itextpdf.layout.properties.TextAlignment;
import com.itextpdf.layout.properties.UnitValue;
import com.volunteer.humanitarianapi.dto.LogisticsResultDto;
import com.volunteer.humanitarianapi.models.AidRequest;
import com.volunteer.humanitarianapi.models.AidRequestItem;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;

@Service
public class PdfGeneratorService {

    public byte[] generateWaybillPdf(AidRequest request, LogisticsResultDto logistics) {
        try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            PdfWriter writer = new PdfWriter(baos);
            PdfDocument pdf = new PdfDocument(writer);
            Document document = new Document(pdf);

            ClassPathResource fontResource = new ClassPathResource("fonts/Gilroy.ttf");
            byte[] fontBytes;
            try (InputStream is = fontResource.getInputStream()) {
                fontBytes = is.readAllBytes();
            }

            PdfFont gilroy = PdfFontFactory.createFont(fontBytes, PdfEncodings.IDENTITY_H);
            document.setFont(gilroy);

            document.add(new Paragraph("МАРШРУТНЫЙ ЛИСТ ВОЛОНТЕРА № " + request.getId())
                    .setBold().setFontSize(18).setTextAlignment(TextAlignment.CENTER));

            document.add(new Paragraph("-----------------------------------------------------------------------")
                    .setTextAlignment(TextAlignment.CENTER));

            document.add(new Paragraph("\nДАТА: " + request.getCreatedAt()));
            document.add(new Paragraph("АДРЕС ДОСТАВКИ: " + request.getRegion()));
            document.add(new Paragraph("ОПИСАНИЕ: " + request.getDescription()));

            document.add(new Paragraph("\nТРЕБОВАНИЯ К ТРАНСПОРТУ").setBold().setFontSize(14));
            document.add(new Paragraph("• Рекомендуемое авто: " + logistics.getRecommendedVehicle()));
            document.add(new Paragraph("• Общий вес: " + logistics.getTotalWeightKg() + " кг"));
            document.add(new Paragraph("• Общий объем: " + logistics.getTotalVolumeM3() + " м3"));

            document.add(new Paragraph("\nСОСТАВ ГРУЗА:").setBold().setFontSize(14));
            Table table = new Table(UnitValue.createPointArray(new float[]{300, 100}));
            table.addHeaderCell("Наименование");
            table.addHeaderCell("Кол-во");

            for (AidRequestItem item : request.getItems()) {
                table.addCell(item.getResource().getName());
                table.addCell(String.valueOf(item.getQuantity()));
            }
            document.add(table);

            document.add(new Paragraph("\n\n=========================================").setTextAlignment(TextAlignment.CENTER));
            document.add(new Paragraph("Спасибо за вашу помощь!").setTextAlignment(TextAlignment.CENTER).setItalic());

            document.close();
            return baos.toByteArray();
        } catch (Exception e) {
            throw new RuntimeException("Ошибка создания PDF: " + e.getMessage());
        }
    }
}