package com.volunteer.humanitarianapi.services;

import com.volunteer.humanitarianapi.dto.LogisticsResultDto;
import com.volunteer.humanitarianapi.models.AidRequest;
import com.volunteer.humanitarianapi.models.AidRequestItem;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;

@Service
public class LogisticsService {

    private final AidRequestService aidRequestService;

    public LogisticsService(AidRequestService aidRequestService) {
        this.aidRequestService = aidRequestService;
    }

    public LogisticsResultDto calculateForRequest(Long requestId) {
        AidRequest request = aidRequestService.getRequestById(requestId);

        BigDecimal totalWeight = BigDecimal.ZERO;
        BigDecimal totalVolume = BigDecimal.ZERO;

        for (AidRequestItem item : request.getItems()) {
            BigDecimal qty = item.getQuantity();

            BigDecimal unitWeight = item.getResource().getWeightKg() != null ? item.getResource().getWeightKg() : BigDecimal.ZERO;
            BigDecimal unitVolume = item.getResource().getVolumeM3() != null ? item.getResource().getVolumeM3() : BigDecimal.ZERO;

            BigDecimal itemTotalWeight = unitWeight.multiply(qty);
            BigDecimal itemTotalVolume = unitVolume.multiply(qty);

            totalWeight = totalWeight.add(itemTotalWeight);
            totalVolume = totalVolume.add(itemTotalVolume);
        }

        String vehicle = determineVehicle(totalWeight);

        LogisticsResultDto result = new LogisticsResultDto();
        result.setTotalWeightKg(totalWeight);
        result.setTotalVolumeM3(totalVolume);
        result.setRecommendedVehicle(vehicle);
        result.setMessage("Расчет выполнен для " + request.getItems().size() + " уникальных позиций.");

        return result;
    }

    private String determineVehicle(BigDecimal weight) {
        double w = weight.doubleValue();
        if (w == 0) return "Груз отсутствует в заявке";
        if (w <= 300) return "Легковой автомобиль (седан/хэтчбек)";
        if (w <= 800) return "Универсал / Кроссовер / Минивэн";
        if (w <= 1500) return "Легкий коммерческий транспорт (Газель / Фургон)";
        if (w <= 5000) return "Среднетоннажный грузовик (до 5 тонн)";
        return "Тяжелый грузовой транспорт (Фура)";
    }
}